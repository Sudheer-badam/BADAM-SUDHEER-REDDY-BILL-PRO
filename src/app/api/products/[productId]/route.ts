import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { productId } = await params;
  const existing = await prisma.product.findFirst({
    where: { id: productId, shop: { ownerId: user.id } },
  });
  if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

  try {
    const body = await req.json();
    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        ...(body.brand !== undefined ? { brand: String(body.brand).trim() } : {}),
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.description !== undefined
          ? { description: body.description ? String(body.description).trim() : null }
          : {}),
        ...(body.category !== undefined ? { category: String(body.category).trim() } : {}),
        ...(body.sku !== undefined ? { sku: String(body.sku).trim() } : {}),
        ...(body.barcode !== undefined ? { barcode: body.barcode ? String(body.barcode).trim() : null } : {}),
        ...(body.weight !== undefined ? { weight: body.weight ? String(body.weight).trim() : null } : {}),
        ...(body.batchCode !== undefined ? { batchCode: body.batchCode ? String(body.batchCode).trim() : null } : {}),
        ...(body.mfgDate !== undefined ? { mfgDate: body.mfgDate ? String(body.mfgDate).trim() : null } : {}),
        ...(body.expDate !== undefined ? { expDate: body.expDate ? String(body.expDate).trim() : null } : {}),
        ...(body.purchasePrice !== undefined ? { purchasePrice: Number(body.purchasePrice) } : {}),
        ...(body.sellingPrice !== undefined ? { sellingPrice: Number(body.sellingPrice) } : {}),
        ...(body.gstPercentage !== undefined ? { gstPercentage: Number(body.gstPercentage) } : {}),
        ...(body.minStockAlert !== undefined ? { minStockAlert: Math.max(0, Math.floor(Number(body.minStockAlert))) } : {}),
      },
      include: { inventory: true },
    });
    return NextResponse.json({ product });
  } catch (err) {
    console.error('Update product error:', err);
    return NextResponse.json({ error: 'Failed to update product.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { productId } = await params;
  const existing = await prisma.product.findFirst({
    where: { id: productId, shop: { ownerId: user.id } },
  });
  if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

  await prisma.product.delete({ where: { id: productId } });
  return NextResponse.json({ ok: true });
}
