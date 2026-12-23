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

  const customers = await prisma.customer.findMany({
    where: {
      shopId,
      ...(q
        ? {
            OR: [
              { fullName: { contains: q } },
              { mobile: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });

  return NextResponse.json({ customers });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const shopId = String(body.shopId ?? '');
    const fullName = String(body.fullName ?? '').trim();
    const mobile = String(body.mobile ?? '').trim();
    const address = String(body.address ?? '').trim();
    const state = String(body.state ?? '').trim();
    const district = String(body.district ?? '').trim();
    const pinCode = String(body.pinCode ?? '').trim();

    if (!shopId || !fullName || !mobile || !address || !state || !district || !pinCode) {
      return NextResponse.json(
        { error: 'Shop, full name, mobile, address, state, district, and PIN code are required.' },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.findFirst({ where: { id: shopId, ownerId: user.id } });
    if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

    // Upsert by [shopId, mobile] to avoid duplicate customer records
    const customer = await prisma.customer.upsert({
      where: { shopId_mobile: { shopId, mobile } },
      update: {
        fullName,
        address,
        state,
        district,
        mandal: body.mandal ? String(body.mandal).trim() : null,
        village: body.village ? String(body.village).trim() : null,
        pinCode,
      },
      create: {
        shopId,
        fullName,
        mobile,
        address,
        state,
        district,
        mandal: body.mandal ? String(body.mandal).trim() : null,
        village: body.village ? String(body.village).trim() : null,
        pinCode,
      },
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (err) {
    console.error('Create customer error:', err);
    return NextResponse.json({ error: 'Failed to save customer.' }, { status: 500 });
  }
}
