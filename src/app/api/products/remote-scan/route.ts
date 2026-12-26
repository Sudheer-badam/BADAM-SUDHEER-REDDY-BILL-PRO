import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const shopId = String(body.shopId ?? '').trim();
    if (!shopId) {
      return NextResponse.json({ error: 'shopId is required' }, { status: 400 });
    }

    const shop = await prisma.shop.findFirst({ where: { id: shopId, ownerId: user.id } });
    if (!shop) {
      return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
    }

    // Prune expired sessions opportunistically
    await prisma.remoteScanSession.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });

    const token = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000); // 20 minutes

    const session = await prisma.remoteScanSession.create({
      data: {
        shopId,
        token,
        status: 'WAITING',
        expiresAt,
      },
    });

    return NextResponse.json({
      token: session.token,
      expiresAt: session.expiresAt,
      shopName: shop.name,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to create mobile scan link' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const token = (searchParams.get('token') ?? '').trim();
  const clearAfterRead = searchParams.get('reset') === '1';

  if (!token) {
    return NextResponse.json({ error: 'token is required' }, { status: 400 });
  }

  const session = await prisma.remoteScanSession.findUnique({
    where: { token },
    include: { shop: { select: { ownerId: true } } },
  });

  if (!session || session.shop.ownerId !== user.id) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  if (session.expiresAt < new Date()) {
    return NextResponse.json({ error: 'Session expired' }, { status: 410 });
  }

  if (clearAfterRead) {
    await prisma.remoteScanSession.update({
      where: { id: session.id },
      data: { shot1DataUrl: null, shot2DataUrl: null, status: 'WAITING' },
    });
    return NextResponse.json({ status: 'WAITING', hasShot1: false, hasShot2: false });
  }

  return NextResponse.json({
    status: session.status,
    hasShot1: Boolean(session.shot1DataUrl),
    hasShot2: Boolean(session.shot2DataUrl),
    shot1DataUrl: session.shot1DataUrl,
    shot2DataUrl: session.shot2DataUrl,
    expiresAt: session.expiresAt,
  });
}
