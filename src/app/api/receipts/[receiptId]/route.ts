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
