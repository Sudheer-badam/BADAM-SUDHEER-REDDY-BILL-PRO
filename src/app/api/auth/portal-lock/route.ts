import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getIdentityUser, hashPassword, verifyPassword } from '@/lib/auth';
import {
  PORTAL_UNLOCK_COOKIE_NAME,
  getPortalLockStatusForUser,
  isMainAdminEmail,
  signPortalUnlockToken,
} from '@/lib/portal-lock';

function attachUnlockCookie(res: NextResponse, token: string) {
  res.cookies.set(PORTAL_UNLOCK_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

function clearUnlockCookie(res: NextResponse) {
  res.cookies.set(PORTAL_UNLOCK_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function GET() {
  const identity = await getIdentityUser();
  const status = await getPortalLockStatusForUser(identity);
  return NextResponse.json(status);
}

export async function POST(req: Request) {
  const identity = await getIdentityUser();
  if (!identity) {
    return NextResponse.json({ error: 'Please sign in with Google or Microsoft first.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = String(body.action ?? '').trim();
    const isAdmin = isMainAdminEmail(identity.email);

    if (action === 'lock') {
      const res = NextResponse.json({ ok: true, unlocked: false });
      clearUnlockCookie(res);
      return res;
    }

    const existing = await prisma.portalSecurity.findUnique({ where: { id: 'default' } });

    if (action === 'setup') {
      if (!isAdmin) {
        return NextResponse.json(
          { error: 'Only Main Admin emails can create the initial portal password.' },
          { status: 403 }
        );
      }
      if (existing?.passwordHash) {
        return NextResponse.json(
          { error: 'Portal password is already initialized. Please unlock or use Change Password.' },
          { status: 409 }
        );
      }

      const password = String(body.password ?? '');
      if (password.length < 4) {
        return NextResponse.json(
          { error: 'Password must be at least 4 characters long.' },
          { status: 400 }
        );
      }

      const passwordHash = await hashPassword(password);
      const created = await prisma.portalSecurity.upsert({
        where: { id: 'default' },
        update: {
          passwordHash,
          passwordVersion: 1,
          updatedByEmail: identity.email,
        },
        create: {
          id: 'default',
          passwordHash,
          passwordVersion: 1,
          updatedByEmail: identity.email,
        },
      });

      const unlockToken = await signPortalUnlockToken({
        userId: identity.id,
        passwordVersion: created.passwordVersion,
      });
      const res = NextResponse.json({
        ok: true,
        passwordVersion: created.passwordVersion,
        message: 'Portal lock password created and unlocked.',
      });
      attachUnlockCookie(res, unlockToken);
      return res;
    }

    if (action === 'unlock') {
      if (!existing?.passwordHash) {
        return NextResponse.json(
          { error: 'Portal password has not been set by Main Admin yet.' },
          { status: 400 }
        );
      }

      const password = String(body.password ?? '');
      if (!password) {
        return NextResponse.json({ ok: false, error: 'Please enter the portal password.' }, { status: 400 });
      }

      const valid = await verifyPassword(password, existing.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { ok: false, error: 'Incorrect Person — Wrong password entered. Please try again.' },
          { status: 401 }
        );
      }

      const unlockToken = await signPortalUnlockToken({
        userId: identity.id,
        passwordVersion: existing.passwordVersion,
      });
      const res = NextResponse.json({
        ok: true,
        passwordVersion: existing.passwordVersion,
      });
      attachUnlockCookie(res, unlockToken);
      return res;
    }

    if (action === 'change') {
      if (!isAdmin) {
        return NextResponse.json(
          { error: 'Only Main Admin emails can change the portal password.' },
          { status: 403 }
        );
      }
      if (!existing?.passwordHash) {
        return NextResponse.json(
          { error: 'Portal password is not initialized yet. Create an initial password first.' },
          { status: 400 }
        );
      }

      const currentPassword = String(body.currentPassword ?? '');
      const newPassword = String(body.newPassword ?? '');

      if (!currentPassword) {
        return NextResponse.json({ error: 'Please enter the current password.' }, { status: 400 });
      }
      if (newPassword.length < 4) {
        return NextResponse.json(
          { error: 'New password must be at least 4 characters long.' },
          { status: 400 }
        );
      }

      const matches = await verifyPassword(currentPassword, existing.passwordHash);
      if (!matches) {
        return NextResponse.json(
          { error: 'Current password is incorrect. Access denied.' },
          { status: 401 }
        );
      }

      const newHash = await hashPassword(newPassword);
      const updated = await prisma.portalSecurity.update({
        where: { id: 'default' },
        data: {
          passwordHash: newHash,
          passwordVersion: { increment: 1 },
          updatedByEmail: identity.email,
        },
      });

      const unlockToken = await signPortalUnlockToken({
        userId: identity.id,
        passwordVersion: updated.passwordVersion,
      });
      const res = NextResponse.json({
        ok: true,
        passwordVersion: updated.passwordVersion,
        message: 'Portal password updated! All other sessions have been locked out.',
      });
      attachUnlockCookie(res, unlockToken);
      return res;
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (err) {
    console.error('Portal lock error:', err);
    return NextResponse.json({ error: 'Security verification failed.' }, { status: 500 });
  }
}
