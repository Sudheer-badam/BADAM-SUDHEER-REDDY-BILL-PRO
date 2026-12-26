import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get('shopId');
  const q = (searchParams.get('q') ?? '').trim();

  if (!shopId) {
    return NextResponse.json({ error: 'shopId is required' }, { status: 400 });
  }

  const shop = await prisma.shop.findFirst({ where: { id: shopId, ownerId: user.id } });
  if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  const products = await prisma.product.findMany({
    where: {
      shopId,
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { brand: { contains: q } },
              { sku: { contains: q } },
              { barcode: { contains: q } },
              { weight: { contains: q } },
              { batchCode: { contains: q } },
              { category: { contains: q } },
            ],
          }
        : {}),
    },
    include: { inventory: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const shopId = String(body.shopId ?? '');
    const brand = String(body.brand ?? '').trim();
    const name = String(body.name ?? '').trim();
    const category = String(body.category ?? 'General').trim();
    const sku = String(body.sku ?? '').trim();
    const purchasePrice = Number(body.purchasePrice ?? 0);
    const sellingPrice = Number(body.sellingPrice ?? 0);
    const gstPercentage = body.gstPercentage !== undefined ? Number(body.gstPercentage) : 18;
    const initialStock = Math.max(0, Math.floor(Number(body.stockQuantity ?? 0)));
    const minStockAlert = Math.max(0, Math.floor(Number(body.minStockAlert ?? 5)));

    if (!shopId || !brand || !name || !sku || sellingPrice < 0) {
      return NextResponse.json(
        { error: 'Shop, brand, product name, SKU, and valid selling price are required.' },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.findFirst({ where: { id: shopId, ownerId: user.id } });
    if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

    const existingSku = await prisma.product.findUnique({
      where: { shopId_sku: { shopId, sku } },
    });
    if (existingSku) {
      return NextResponse.json({ error: `SKU "${sku}" already exists in this shop.` }, { status: 409 });
    }

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          shopId,
          brand,
          name,
          description: body.description ? String(body.description).trim() : null,
          category,
          sku,
          barcode: body.barcode ? String(body.barcode).trim() : null,
          weight: body.weight ? String(body.weight).trim() : null,
          batchCode: body.batchCode ? String(body.batchCode).trim() : null,
          mfgDate: body.mfgDate ? String(body.mfgDate).trim() : null,
          expDate: body.expDate ? String(body.expDate).trim() : null,
          purchasePrice,
          sellingPrice,
          gstPercentage,
          imageUrl: body.imageUrl || null,
          minStockAlert,
          inventory: {
            create: {
              shopId,
              quantity: initialStock,
            },
          },
        },
        include: { inventory: true },
      });

      if (initialStock > 0) {
        await tx.stockMovement.create({
          data: {
            shopId,
            productId: created.id,
            type: 'IN',
            quantityChange: initialStock,
            previousQty: 0,
            newQty: initialStock,
            reason: 'Initial stock on product creation',
          },
        });
      }

      return created;
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error('Create product error:', err);
    return NextResponse.json({ error: 'Failed to create product.' }, { status: 500 });
  }
}
