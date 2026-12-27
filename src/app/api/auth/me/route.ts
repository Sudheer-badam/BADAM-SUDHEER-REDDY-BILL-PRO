import { NextResponse } from 'next/server';
import { getIdentityUser } from '@/lib/auth';
import { getPortalLockStatusForUser } from '@/lib/portal-lock';

export async function GET() {
  const user = await getIdentityUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const lockStatus = await getPortalLockStatusForUser(user);
  return NextResponse.json({ user, lockStatus });
}
