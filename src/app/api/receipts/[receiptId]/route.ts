import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ receiptId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { receiptId } = await params;
  const receipt = await prisma.receipt.findFirst({
    where: {
      id: receiptId,
      shop: { ownerId: user.id },
    },
    include: {
      shop: { include: { signature: true, settings: true } },
      customer: true,
      items: true,
    },
  });

  if (!receipt) return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });
  return NextResponse.json({ receipt });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ receiptId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { receiptId } = await params;
  const existing = await prisma.receipt.findFirst({
    where: { id: receiptId, shop: { ownerId: user.id } },
  });
  if (!existing) return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });

  try {
    const body = await req.json();
    const paymentMethod = body.paymentMethod ? String(body.paymentMethod).toUpperCase() : existing.paymentMethod;
    const paymentReference =
      body.paymentReference !== undefined
        ? body.paymentReference
          ? String(body.paymentReference).trim()
          : null
        : existing.paymentReference;

    const paidAmount =
      body.paidAmount !== undefined
        ? Math.max(0, Math.min(existing.grandTotal, Math.round(Number(body.paidAmount) * 100) / 100))
        : existing.grandTotal;
    const dueAmount = Math.max(0, Math.round((existing.grandTotal - paidAmount) * 100) / 100);
    const paymentStatus = dueAmount <= 0 ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'PENDING';

    const receipt = await prisma.receipt.update({
      where: { id: receiptId },
      data: {
        paymentMethod,
        paymentStatus,
        paidAmount,
        dueAmount,
        paymentReference,
      },
      include: {
        shop: { include: { signature: true, settings: true } },
        customer: true,
        items: true,
      },
    });

    return NextResponse.json({ receipt });
  } catch (err) {
    console.error('Update receipt payment error:', err);
    return NextResponse.json({ error: 'Failed to update payment.' }, { status: 500 });
  }
}
