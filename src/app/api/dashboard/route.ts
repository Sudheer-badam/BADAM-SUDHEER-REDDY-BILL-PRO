import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const shops = await prisma.shop.findMany({
    where: { ownerId: user.id },
    include: {
      settings: true,
      _count: { select: { products: true, customers: true, receipts: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const shopIds = shops.map((s) => s.id);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [totalReceipts, todayReceipts, totalProducts, recentReceipts, productsWithInventory] =
    await Promise.all([
      prisma.receipt.count({ where: { shopId: { in: shopIds } } }),
      prisma.receipt.aggregate({
        where: { shopId: { in: shopIds }, createdAt: { gte: startOfToday } },
        _sum: { grandTotal: true },
      }),
      prisma.product.count({ where: { shopId: { in: shopIds } } }),
      prisma.receipt.findMany({
        where: { shopId: { in: shopIds } },
        include: {
          shop: { select: { id: true, name: true } },
          customer: { select: { id: true, fullName: true, mobile: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.product.findMany({
        where: { shopId: { in: shopIds } },
        include: {
          inventory: true,
          shop: { select: { id: true, name: true } },
        },
      }),
    ]);

  const lowStockProducts = productsWithInventory
    .filter((p) => (p.inventory?.quantity ?? 0) <= p.minStockAlert)
    .map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      sku: p.sku,
      shopId: p.shopId,
      shopName: p.shop.name,
      quantity: p.inventory?.quantity ?? 0,
      minStockAlert: p.minStockAlert,
    }));

  return NextResponse.json({
    user,
    stats: {
      totalShops: shops.length,
      totalReceipts,
      todaySales: todayReceipts._sum.grandTotal ?? 0,
      totalProducts,
      lowStockCount: lowStockProducts.length,
    },
    shops,
    recentReceipts,
    lowStockProducts,
  });
}
