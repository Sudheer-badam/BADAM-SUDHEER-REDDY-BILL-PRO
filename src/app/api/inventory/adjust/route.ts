import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const shopId = String(body.shopId ?? '');
    const productId = String(body.productId ?? '');
    const type = String(body.type ?? 'IN').toUpperCase(); // IN, OUT, ADJUSTMENT
    const quantity = Math.floor(Number(body.quantity ?? 0));
    const reason = String(body.reason ?? 'Manual stock update').trim();

    if (!shopId || !productId || !['IN', 'OUT', 'ADJUSTMENT'].includes(type)) {
      return NextResponse.json({ error: 'Invalid stock adjustment parameters.' }, { status: 400 });
    }
    if (quantity <= 0 && type !== 'ADJUSTMENT') {
      return NextResponse.json({ error: 'Quantity must be greater than 0.' }, { status: 400 });
    }
    if (quantity < 0) {
      return NextResponse.json({ error: 'Quantity cannot be negative.' }, { status: 400 });
    }

    const product = await prisma.product.findFirst({
      where: { id: productId, shopId, shop: { ownerId: user.id } },
      include: { inventory: true },
    });
    if (!product) return NextResponse.json({ error: 'Product not found in this shop.' }, { status: 404 });

    const result = await prisma.$transaction(async (tx) => {
      const prevQty = product.inventory?.quantity ?? 0;
      let newQty = prevQty;
      let change = 0;

      if (type === 'IN') {
        newQty = prevQty + quantity;
        change = quantity;
      } else if (type === 'OUT') {
        if (prevQty < quantity) {
          throw new Error('INSUFFICIENT_STOCK');
        }
        newQty = prevQty - quantity;
        change = -quantity;
      } else {
        // ADJUSTMENT sets exact quantity
        newQty = quantity;
        change = newQty - prevQty;
      }

      const inventory = await tx.inventory.upsert({
        where: { productId },
        update: { quantity: newQty },
        create: { shopId, productId, quantity: newQty },
      });

      const movement = await tx.stockMovement.create({
        data: {
          shopId,
          productId,
          type,
          quantityChange: change,
          previousQty: prevQty,
          newQty,
          reason,
        },
      });

      return { inventory, movement };
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'INSUFFICIENT_STOCK') {
      return NextResponse.json({ error: 'Cannot reduce stock below 0.' }, { status: 400 });
    }
    console.error('Stock adjust error:', err);
    return NextResponse.json({ error: 'Failed to adjust stock.' }, { status: 500 });
  }
}
