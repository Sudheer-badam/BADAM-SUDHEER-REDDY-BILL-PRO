import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { calculateBill } from '@/lib/gst';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get('shopId');
  const q = (searchParams.get('q') ?? '').trim();
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  const ownerShops = await prisma.shop.findMany({
    where: { ownerId: user.id },
    select: { id: true },
  });
  const allowedShopIds = ownerShops.map((s) => s.id);

  if (shopId && !allowedShopIds.includes(shopId)) {
    return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
  }

  const dateFilter: { gte?: Date; lte?: Date } = {};
  if (from) dateFilter.gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    dateFilter.lte = end;
  }

  const receipts = await prisma.receipt.findMany({
    where: {
      shopId: shopId ? shopId : { in: allowedShopIds },
      ...(from || to ? { createdAt: dateFilter } : {}),
      ...(q
        ? {
            OR: [
              { formattedNumber: { contains: q } },
              { customer: { fullName: { contains: q } } },
              { customer: { mobile: { contains: q } } },
              { shop: { name: { contains: q } } },
              { items: { some: { productName: { contains: q } } } },
            ],
          }
        : {}),
    },
    include: {
      shop: { select: { id: true, name: true } },
      customer: { select: { id: true, fullName: true, mobile: true } },
      items: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return NextResponse.json({ receipts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const shopId = String(body.shopId ?? '');
    const idempotencyKey = String(body.idempotencyKey ?? '').trim() || `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const rawDiscount = Number(body.discount ?? 0);
    const discount = Number.isFinite(rawDiscount) ? Math.max(0, rawDiscount) : 0;
    const isInterState = Boolean(body.isInterState);
    const taxInclusive = Boolean(body.taxInclusive);
    const paymentMethod = String(body.paymentMethod ?? 'CASH').toUpperCase();
    const rawPaymentStatus = String(body.paymentStatus ?? 'PAID').toUpperCase();
    const requestedPaid =
      body.paidAmount !== undefined && Number.isFinite(Number(body.paidAmount))
        ? Number(body.paidAmount)
        : undefined;
    const paymentReference = body.paymentReference ? String(body.paymentReference).trim() : null;
    const notes = body.notes ? String(body.notes).trim() : null;
    const customerInput = body.customer;
    const itemsInput = Array.isArray(body.items) ? body.items : [];

    if (!shopId || !customerInput || itemsInput.length === 0) {
      return NextResponse.json(
        { error: 'Shop, customer details, and at least one item are required.' },
        { status: 400 }
      );
    }

    // Check idempotency first to prevent duplicate receipts on double-click
    const existingReceipt = await prisma.receipt.findUnique({
      where: { idempotencyKey },
      include: {
        shop: { include: { signature: true, settings: true } },
        customer: true,
        items: true,
      },
    });
    if (existingReceipt) {
      return NextResponse.json({ receipt: existingReceipt, deduplicated: true });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: shopId, ownerId: user.id },
      select: { id: true },
    });
    if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

    const createdReceiptId = await prisma.$transaction(
      async (tx) => {
        // 1. Upsert customer
        const mobile = String(customerInput.mobile ?? '').trim();
        const fullName = String(customerInput.fullName ?? '').trim();
        if (!mobile || !fullName) {
          throw new Error('CUSTOMER_REQUIRED');
        }

        const customer = await tx.customer.upsert({
          where: { shopId_mobile: { shopId, mobile } },
          update: {
            fullName,
            address: String(customerInput.address ?? '').trim(),
            state: String(customerInput.state ?? '').trim(),
            district: String(customerInput.district ?? '').trim(),
            mandal: customerInput.mandal ? String(customerInput.mandal).trim() : null,
            village: customerInput.village ? String(customerInput.village).trim() : null,
            pinCode: String(customerInput.pinCode ?? '').trim(),
          },
          create: {
            shopId,
            fullName,
            mobile,
            address: String(customerInput.address ?? '').trim(),
            state: String(customerInput.state ?? '').trim(),
            district: String(customerInput.district ?? '').trim(),
            mandal: customerInput.mandal ? String(customerInput.mandal).trim() : null,
            village: customerInput.village ? String(customerInput.village).trim() : null,
            pinCode: String(customerInput.pinCode ?? '').trim(),
          },
        });

        // 2. Verify products and stock (aggregate if duplicate product rows were sent)
        const productIds: string[] = Array.from(
          new Set<string>(itemsInput.map((i: { productId: string }) => String(i.productId)))
        );
        const products = await tx.product.findMany({
          where: { id: { in: productIds }, shopId },
          include: { inventory: true },
        });
        const productMap = new Map(products.map((p) => [p.id, p]));

        const requestedTotals = new Map<string, number>();
        const billInputs = itemsInput.map(
          (item: { productId: string; quantity: number; unitPrice?: number; gstPercentage?: number }) => {
            const prod = productMap.get(String(item.productId));
            if (!prod) throw new Error('PRODUCT_NOT_FOUND');

            const rawQty = Number(item.quantity);
            const qty = Number.isFinite(rawQty) ? Math.max(1, Math.floor(rawQty)) : 1;
            const cumulativeRequested = (requestedTotals.get(prod.id) ?? 0) + qty;
            requestedTotals.set(prod.id, cumulativeRequested);

            const available = prod.inventory?.quantity ?? 0;
            if (cumulativeRequested > available) {
              throw new Error(
                `INSUFFICIENT_STOCK:${prod.name} (Available: ${available}, Requested: ${cumulativeRequested})`
              );
            }

            const rawPrice = item.unitPrice !== undefined ? Number(item.unitPrice) : prod.sellingPrice;
            const rawGst =
              item.gstPercentage !== undefined ? Number(item.gstPercentage) : prod.gstPercentage;

            return {
              product: prod,
              quantity: qty,
              unitPrice: Number.isFinite(rawPrice) ? Math.max(0, rawPrice) : prod.sellingPrice,
              gstPercentage: Number.isFinite(rawGst) ? Math.max(0, rawGst) : prod.gstPercentage,
            };
          }
        );

        // 3. Calculate GST & totals
        const summary = calculateBill(
          billInputs.map((b: { quantity: number; unitPrice: number; gstPercentage: number }) => ({
            quantity: b.quantity,
            unitPrice: b.unitPrice,
            gstPercentage: b.gstPercentage,
          })),
          { discount, isInterState, taxInclusive }
        );

        // 4. Compute safe non-colliding receipt number for this shop
        const [settings, maxReceiptAgg] = await Promise.all([
          tx.shopSettings.upsert({
            where: { shopId },
            update: { nextReceiptNumber: { increment: 1 } },
            create: { shopId, nextReceiptNumber: 2 },
          }),
          tx.receipt.aggregate({
            where: { shopId },
            _max: { receiptNumber: true },
          }),
        ]);

        const candidateNum = settings.nextReceiptNumber - 1;
        const maxExistingNum = maxReceiptAgg._max.receiptNumber ?? 0;
        const receiptNumber = Math.max(candidateNum, maxExistingNum + 1);
        if (receiptNumber >= settings.nextReceiptNumber) {
          await tx.shopSettings.update({
            where: { shopId },
            data: { nextReceiptNumber: receiptNumber + 1 },
          });
        }

        const prefix = settings.receiptPrefix || '';
        const formattedNumber = `${prefix}${String(receiptNumber).padStart(4, '0')}`;

        // 5. Compute payment breakdown
        let paidAmount = summary.grandTotal;
        let paymentStatus = rawPaymentStatus;
        if (paymentStatus === 'PENDING' || paymentMethod === 'CREDIT') {
          paidAmount = 0;
          paymentStatus = 'PENDING';
        } else if (
          paymentStatus === 'PARTIAL' &&
          requestedPaid !== undefined &&
          !Number.isNaN(requestedPaid)
        ) {
          paidAmount = Math.max(
            0,
            Math.min(summary.grandTotal, Math.round(requestedPaid * 100) / 100)
          );
          paymentStatus =
            paidAmount >= summary.grandTotal ? 'PAID' : paidAmount <= 0 ? 'PENDING' : 'PARTIAL';
        } else {
          paidAmount = summary.grandTotal;
          paymentStatus = 'PAID';
        }
        const dueAmount = Math.max(0, Math.round((summary.grandTotal - paidAmount) * 100) / 100);

        // 6. Create Receipt + ReceiptItems (fetch nested shop images AFTER transaction commits)
        const createdReceipt = await tx.receipt.create({
          data: {
            shopId,
            customerId: customer.id,
            receiptNumber,
            formattedNumber,
            idempotencyKey,
            subtotal: summary.subtotal,
            discount: summary.discount,
            cgstAmount: summary.cgstAmount,
            sgstAmount: summary.sgstAmount,
            igstAmount: summary.igstAmount,
            totalTax: summary.totalTax,
            grandTotal: summary.grandTotal,
            isInterState,
            taxInclusive,
            paymentMethod,
            paymentStatus,
            paidAmount,
            dueAmount,
            paymentReference,
            notes,
            items: {
              create: billInputs.map(
                (
                  b: {
                    product: { id: string; name: string; brand: string; weight?: string | null };
                    quantity: number;
                    unitPrice: number;
                    gstPercentage: number;
                  },
                  idx: number
                ) => {
                  const displayWeight =
                    b.product.weight &&
                    !b.product.name.toLowerCase().includes(b.product.weight.toLowerCase())
                      ? ` (${b.product.weight})`
                      : '';
                  return {
                    productId: b.product.id,
                    productName: `${b.product.name}${displayWeight}`,
                    productBrand: b.product.brand,
                    quantity: summary.items[idx].quantity,
                    unitPrice: summary.items[idx].unitPrice,
                    gstPercentage: summary.items[idx].gstPercentage,
                    taxAmount: summary.items[idx].taxAmount,
                    totalAmount: summary.items[idx].totalAmount,
                  };
                }
              ),
            },
          },
          select: { id: true },
        });

        // 7. Reduce Inventory & log StockMovements in parallel inside transaction
        const stockMovementsData: Array<{
          shopId: string;
          productId: string;
          type: string;
          quantityChange: number;
          previousQty: number;
          newQty: number;
          reason: string;
          referenceId: string;
        }> = [];

        const inventoryUpdates: Promise<unknown>[] = [];
        for (const [pid, deductedQty] of requestedTotals.entries()) {
          const prod = productMap.get(pid)!;
          const prevQty = prod.inventory?.quantity ?? 0;
          const newQty = prevQty - deductedQty;

          inventoryUpdates.push(
            tx.inventory.upsert({
              where: { productId: pid },
              update: { quantity: newQty },
              create: { shopId, productId: pid, quantity: newQty },
            })
          );

          stockMovementsData.push({
            shopId,
            productId: pid,
            type: 'OUT',
            quantityChange: -deductedQty,
            previousQty: prevQty,
            newQty,
            reason: `Sale - Receipt ${formattedNumber}`,
            referenceId: createdReceipt.id,
          });
        }

        await Promise.all([
          ...inventoryUpdates,
          tx.stockMovement.createMany({ data: stockMovementsData }),
        ]);

        return createdReceipt.id;
      },
      { maxWait: 10000, timeout: 25000 }
    );

    const receipt = await prisma.receipt.findUnique({
      where: { id: createdReceiptId },
      include: {
        shop: { include: { signature: true, settings: true } },
        customer: true,
        items: true,
      },
    });

    return NextResponse.json({ receipt }, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.message === 'CUSTOMER_REQUIRED') {
        return NextResponse.json({ error: 'Customer name and mobile number are required.' }, { status: 400 });
      }
      if (err.message === 'PRODUCT_NOT_FOUND') {
        return NextResponse.json({ error: 'One or more selected products were not found.' }, { status: 404 });
      }
      if (err.message.startsWith('INSUFFICIENT_STOCK:')) {
        return NextResponse.json({ error: err.message.replace('INSUFFICIENT_STOCK:', 'Insufficient stock: ') }, { status: 400 });
      }
    }
    const detail = err instanceof Error ? err.message : '';
    console.error('Create receipt error:', err);
    return NextResponse.json(
      { error: detail ? `Failed to generate receipt: ${detail}` : 'Failed to generate receipt.' },
      { status: 500 }
    );
  }
}
