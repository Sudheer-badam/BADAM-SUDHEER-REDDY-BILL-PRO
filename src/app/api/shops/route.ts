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
      signature: true,
      _count: {
        select: { products: true, customers: true, receipts: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ shops });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name ?? '').trim();
    const ownerName = String(body.ownerName ?? user.name).trim();
    const address = String(body.address ?? '').trim();
    const state = String(body.state ?? '').trim();
    const district = String(body.district ?? '').trim();
    const pinCode = String(body.pinCode ?? '').trim();
    const phone = String(body.phone ?? '').trim();

    if (!name || !ownerName || !address || !state || !district || !pinCode || !phone) {
      return NextResponse.json(
        { error: 'Shop name, owner name, address, state, district, PIN code, and phone are required.' },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.create({
      data: {
        ownerId: user.id,
        name,
        ownerName,
        logoUrl: body.logoUrl || null,
        address,
        state,
        district,
        mandal: body.mandal ? String(body.mandal).trim() : null,
        village: body.village ? String(body.village).trim() : null,
        pinCode,
        phone,
        altPhone: body.altPhone ? String(body.altPhone).trim() : null,
        email: body.email ? String(body.email).trim() : null,
        gstNumber: body.gstNumber ? String(body.gstNumber).trim().toUpperCase() : null,
        regDetails: body.regDetails ? String(body.regDetails).trim() : null,
        settings: {
          create: {
            nextReceiptNumber: 1,
            receiptPrefix: body.receiptPrefix ? String(body.receiptPrefix).trim() : '',
            defaultGstRate: typeof body.defaultGstRate === 'number' ? body.defaultGstRate : 18,
            taxInclusiveDefault: Boolean(body.taxInclusiveDefault),
            upiId: body.upiId ? String(body.upiId).trim() : null,
          },
        },
        ...(body.signatureDataUrl
          ? {
              signature: {
                create: {
                  signatureDataUrl: String(body.signatureDataUrl),
                },
              },
            }
          : {}),
      },
      include: {
        settings: true,
        signature: true,
      },
    });

    return NextResponse.json({ shop }, { status: 201 });
  } catch (err) {
    console.error('Create shop error:', err);
    return NextResponse.json({ error: 'Failed to create shop.' }, { status: 500 });
  }
}
