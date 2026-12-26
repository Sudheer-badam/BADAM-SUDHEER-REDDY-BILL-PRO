import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const MAX_IMAGE_LENGTH = 3_500_000;

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token) {
    return NextResponse.json({ error: 'Invalid link' }, { status: 400 });
  }

  const session = await prisma.remoteScanSession.findUnique({
    where: { token },
    include: { shop: { select: { name: true } } },
  });

  if (!session || session.expiresAt < new Date()) {
    return NextResponse.json(
      { error: 'This mobile camera link has expired. Generate a fresh QR code on your laptop.' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    valid: true,
    shopName: session.shop.name,
    status: session.status,
    hasShot1: Boolean(session.shot1DataUrl),
    hasShot2: Boolean(session.shot2DataUrl),
    expiresAt: session.expiresAt,
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 400 });
  }

  const session = await prisma.remoteScanSession.findUnique({ where: { token } });
  if (!session || session.expiresAt < new Date()) {
    return NextResponse.json(
      { error: 'Session expired. Generate a new QR code on your laptop.' },
      { status: 410 }
    );
  }

  try {
    const body = await req.json();
    const shot = String(body.shot ?? '');

    if (shot === 'reset') {
      await prisma.remoteScanSession.update({
        where: { id: session.id },
        data: { shot1DataUrl: null, shot2DataUrl: null, status: 'WAITING' },
      });
      return NextResponse.json({ ok: true, status: 'WAITING', hasShot1: false, hasShot2: false });
    }

    const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl : '';
    if (!imageDataUrl.startsWith('data:image/') || imageDataUrl.length > MAX_IMAGE_LENGTH) {
      return NextResponse.json({ error: 'Invalid or oversized image payload' }, { status: 400 });
    }

    if (shot === 'shot1') {
      const updated = await prisma.remoteScanSession.update({
        where: { id: session.id },
        data: {
          shot1DataUrl: imageDataUrl,
          status: session.shot2DataUrl ? 'COMPLETED' : 'SHOT1_READY',
        },
      });
      return NextResponse.json({
        ok: true,
        status: updated.status,
        hasShot1: true,
        hasShot2: Boolean(updated.shot2DataUrl),
      });
    }

    if (shot === 'shot2') {
      const updated = await prisma.remoteScanSession.update({
        where: { id: session.id },
        data: {
          shot2DataUrl: imageDataUrl,
          status: 'COMPLETED',
        },
      });
      return NextResponse.json({
        ok: true,
        status: updated.status,
        hasShot1: Boolean(updated.shot1DataUrl),
        hasShot2: true,
      });
    }

    return NextResponse.json({ error: 'Invalid shot parameter' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Failed to upload mobile photo' }, { status: 500 });
  }
}
