import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get('shopId');
  if (!shopId) return NextResponse.json({ error: 'shopId is required' }, { status: 400 });

  const shop = await prisma.shop.findFirst({ where: { id: shopId, ownerId: user.id } });
  if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  const movements = await prisma.stockMovement.findMany({
    where: { shopId },
    include: {
      product: { select: { id: true, name: true, brand: true, sku: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return NextResponse.json({ movements });
}
