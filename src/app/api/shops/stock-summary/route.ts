import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const shops = await prisma.shop.findMany({
    where: { ownerId: user.id },
    select: {
      id: true,
      name: true,
      products: {
        select: {
          sellingPrice: true,
          inventory: { select: { quantity: true } },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  let grandTotalStockPrice = 0;
  let grandTotalUnits = 0;

  const summary = shops.map((shop) => {
    let totalStockPrice = 0;
    let totalUnits = 0;

    for (const p of shop.products) {
      const qty = Math.max(0, p.inventory?.quantity ?? 0);
      totalUnits += qty;
      totalStockPrice += qty * Number(p.sellingPrice || 0);
    }

    totalStockPrice = Math.round(totalStockPrice * 100) / 100;
    grandTotalStockPrice += totalStockPrice;
    grandTotalUnits += totalUnits;

    return {
      shopId: shop.id,
      shopName: shop.name,
      productCount: shop.products.length,
      totalUnits,
      totalStockPrice,
    };
  });

  return NextResponse.json({
    shops: summary,
    grandTotalStockPrice: Math.round(grandTotalStockPrice * 100) / 100,
    grandTotalUnits,
    updatedAt: new Date().toISOString(),
  });
}
