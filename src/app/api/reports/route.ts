import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get('shopId');
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  const shops = await prisma.shop.findMany({
    where: { ownerId: user.id },
    select: { id: true, name: true },
  });
  const allowedShopIds = shops.map((s) => s.id);
  const targetShopIds = shopId && allowedShopIds.includes(shopId) ? [shopId] : allowedShopIds;

  const dateFilter: { gte?: Date; lte?: Date } = {};
  if (from) dateFilter.gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    dateFilter.lte = end;
  }

  const receipts = await prisma.receipt.findMany({
    where: {
      shopId: { in: targetShopIds },
      ...(from || to ? { createdAt: dateFilter } : {}),
    },
    include: {
      shop: { select: { id: true, name: true } },
      customer: { select: { fullName: true, mobile: true } },
      items: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  // Shop-wise summary
  const shopWiseMap = new Map<string, { shopId: string; shopName: string; receiptCount: number; totalSales: number }>();
  for (const s of shops) {
    if (targetShopIds.includes(s.id)) {
      shopWiseMap.set(s.id, { shopId: s.id, shopName: s.name, receiptCount: 0, totalSales: 0 });
    }
  }

  // Daily & Monthly totals
  const dailyMap = new Map<string, number>();
  const monthlyMap = new Map<string, number>();
  const productSalesMap = new Map<string, { productName: string; productBrand: string; quantity: number; revenue: number }>();

  for (const r of receipts) {
    const sw = shopWiseMap.get(r.shopId);
    if (sw) {
      sw.receiptCount += 1;
      sw.totalSales += r.grandTotal;
    }

    const dayKey = r.createdAt.toISOString().slice(0, 10);
    dailyMap.set(dayKey, (dailyMap.get(dayKey) ?? 0) + r.grandTotal);

    const monthKey = r.createdAt.toISOString().slice(0, 7);
    monthlyMap.set(monthKey, (monthlyMap.get(monthKey) ?? 0) + r.grandTotal);

    for (const item of r.items) {
      const key = `${item.productBrand}::${item.productName}`;
      const existing = productSalesMap.get(key) ?? {
        productName: item.productName,
        productBrand: item.productBrand,
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.totalAmount;
      productSalesMap.set(key, existing);
    }
  }

  const products = await prisma.product.findMany({
    where: { shopId: { in: targetShopIds } },
    include: { inventory: true, shop: { select: { name: true } } },
  });

  const lowStock = products
    .filter((p) => (p.inventory?.quantity ?? 0) <= p.minStockAlert)
    .map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      sku: p.sku,
      shopName: p.shop.name,
      quantity: p.inventory?.quantity ?? 0,
      minStockAlert: p.minStockAlert,
    }));

  return NextResponse.json({
    shopWise: Array.from(shopWiseMap.values()),
    dailyTotals: Array.from(dailyMap.entries()).map(([date, total]) => ({ date, total })).slice(0, 30),
    monthlyTotals: Array.from(monthlyMap.entries()).map(([month, total]) => ({ month, total })).slice(0, 12),
    productSales: Array.from(productSalesMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 20),
    lowStock,
    totalInventoryCount: products.reduce((acc, p) => acc + (p.inventory?.quantity ?? 0), 0),
    recentTransactions: receipts.slice(0, 15),
  });
}
