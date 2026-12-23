import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ customerId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { customerId } = await params;
  const existing = await prisma.customer.findFirst({
    where: { id: customerId, shop: { ownerId: user.id } },
  });
  if (!existing) return NextResponse.json({ error: 'Customer not found' }, { status: 404 });

  try {
    const body = await req.json();
    const customer = await prisma.customer.update({
      where: { id: customerId },
      data: {
        ...(body.fullName !== undefined ? { fullName: String(body.fullName).trim() } : {}),
        ...(body.mobile !== undefined ? { mobile: String(body.mobile).trim() } : {}),
        ...(body.address !== undefined ? { address: String(body.address).trim() } : {}),
        ...(body.state !== undefined ? { state: String(body.state).trim() } : {}),
        ...(body.district !== undefined ? { district: String(body.district).trim() } : {}),
        ...(body.mandal !== undefined ? { mandal: body.mandal ? String(body.mandal).trim() : null } : {}),
        ...(body.village !== undefined ? { village: body.village ? String(body.village).trim() : null } : {}),
        ...(body.pinCode !== undefined ? { pinCode: String(body.pinCode).trim() } : {}),
      },
    });
    return NextResponse.json({ customer });
  } catch (err) {
    console.error('Update customer error:', err);
    return NextResponse.json({ error: 'Failed to update customer.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ customerId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { customerId } = await params;
  const existing = await prisma.customer.findFirst({
    where: { id: customerId, shop: { ownerId: user.id } },
  });
  if (!existing) return NextResponse.json({ error: 'Customer not found' }, { status: 404 });

  await prisma.customer.delete({ where: { id: customerId } });
  return NextResponse.json({ ok: true });
}
