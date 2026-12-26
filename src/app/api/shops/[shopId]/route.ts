import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ shopId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { shopId } = await params;
  const shop = await prisma.shop.findFirst({
    where: { id: shopId, ownerId: user.id },
    include: {
      settings: true,
      signature: true,
      _count: { select: { products: true, customers: true, receipts: true } },
    },
  });

  if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  const safeShop = {
    ...shop,
    settings: shop.settings
      ? {
          ...shop.settings,
          geminiApiKey: shop.settings.geminiApiKey ? 'CONFIGURED' : null,
          hasGeminiKey: Boolean(shop.settings.geminiApiKey),
        }
      : null,
  };

  return NextResponse.json({ shop: safeShop });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ shopId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { shopId } = await params;
  const existing = await prisma.shop.findFirst({
    where: { id: shopId, ownerId: user.id },
  });
  if (!existing) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  try {
    const body = await req.json();

    const updated = await prisma.shop.update({
      where: { id: shopId },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.ownerName !== undefined ? { ownerName: String(body.ownerName).trim() } : {}),
        ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl || null } : {}),
        ...(body.address !== undefined ? { address: String(body.address).trim() } : {}),
        ...(body.state !== undefined ? { state: String(body.state).trim() } : {}),
        ...(body.district !== undefined ? { district: String(body.district).trim() } : {}),
        ...(body.mandal !== undefined ? { mandal: body.mandal ? String(body.mandal).trim() : null } : {}),
        ...(body.village !== undefined ? { village: body.village ? String(body.village).trim() : null } : {}),
        ...(body.pinCode !== undefined ? { pinCode: String(body.pinCode).trim() } : {}),
        ...(body.phone !== undefined ? { phone: String(body.phone).trim() } : {}),
        ...(body.altPhone !== undefined ? { altPhone: body.altPhone ? String(body.altPhone).trim() : null } : {}),
        ...(body.email !== undefined ? { email: body.email ? String(body.email).trim() : null } : {}),
        ...(body.gstNumber !== undefined
          ? { gstNumber: body.gstNumber ? String(body.gstNumber).trim().toUpperCase() : null }
          : {}),
        ...(body.regDetails !== undefined
          ? { regDetails: body.regDetails ? String(body.regDetails).trim() : null }
          : {}),
      },
      include: { settings: true, signature: true },
    });

    if (
      body.receiptPrefix !== undefined ||
      body.defaultGstRate !== undefined ||
      body.taxInclusiveDefault !== undefined ||
      body.upiId !== undefined ||
      body.geminiApiKey !== undefined
    ) {
      const cleanedGeminiKey =
        typeof body.geminiApiKey === 'string' && body.geminiApiKey !== 'CONFIGURED'
          ? body.geminiApiKey.trim() || null
          : undefined;

      await prisma.shopSettings.upsert({
        where: { shopId },
        update: {
          ...(body.receiptPrefix !== undefined ? { receiptPrefix: String(body.receiptPrefix).trim() } : {}),
          ...(body.defaultGstRate !== undefined ? { defaultGstRate: Number(body.defaultGstRate) } : {}),
          ...(body.taxInclusiveDefault !== undefined
            ? { taxInclusiveDefault: Boolean(body.taxInclusiveDefault) }
            : {}),
          ...(body.upiId !== undefined ? { upiId: body.upiId ? String(body.upiId).trim() : null } : {}),
          ...(cleanedGeminiKey !== undefined ? { geminiApiKey: cleanedGeminiKey } : {}),
        },
        create: {
          shopId,
          receiptPrefix: body.receiptPrefix ? String(body.receiptPrefix).trim() : '',
          defaultGstRate: body.defaultGstRate !== undefined ? Number(body.defaultGstRate) : 18,
          taxInclusiveDefault: Boolean(body.taxInclusiveDefault),
          upiId: body.upiId ? String(body.upiId).trim() : null,
          ...(cleanedGeminiKey !== undefined ? { geminiApiKey: cleanedGeminiKey } : {}),
        },
      });
    }

    if (body.signatureDataUrl !== undefined) {
      if (body.signatureDataUrl) {
        await prisma.digitalSignature.upsert({
          where: { shopId },
          update: { signatureDataUrl: String(body.signatureDataUrl) },
          create: { shopId, signatureDataUrl: String(body.signatureDataUrl) },
        });
      } else {
        await prisma.digitalSignature.deleteMany({ where: { shopId } });
      }
    }

    const finalShop = await prisma.shop.findUnique({
      where: { id: shopId },
      include: { settings: true, signature: true },
    });

    const safeFinal = finalShop
      ? {
          ...finalShop,
          settings: finalShop.settings
            ? {
                ...finalShop.settings,
                geminiApiKey: finalShop.settings.geminiApiKey ? 'CONFIGURED' : null,
                hasGeminiKey: Boolean(finalShop.settings.geminiApiKey),
              }
            : null,
        }
      : updated;

    return NextResponse.json({ shop: safeFinal });
  } catch (err) {
    console.error('Update shop error:', err);
    return NextResponse.json({ error: 'Failed to update shop.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ shopId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { shopId } = await params;
  const existing = await prisma.shop.findFirst({
    where: { id: shopId, ownerId: user.id },
  });
  if (!existing) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  await prisma.shop.delete({ where: { id: shopId } });
  return NextResponse.json({ ok: true });
}
