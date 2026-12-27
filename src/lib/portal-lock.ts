import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'super-secret-multi-shop-billing-jwt-key-change-in-prod'
);

export const PORTAL_UNLOCK_COOKIE_NAME = 'ms_portal_unlock';

export const MAIN_ADMIN_EMAILS = [
  'badamsudheerreddy@gmail.com',
  '2300033278@kluniversity.in',
] as const;

export function isMainAdminEmail(email?: string | null): boolean {
  const normalized = String(email ?? '').trim().toLowerCase();
  return MAIN_ADMIN_EMAILS.includes(normalized as (typeof MAIN_ADMIN_EMAILS)[number]);
}

export interface PortalUnlockPayload {
  userId: string;
  passwordVersion: number;
}

export interface PortalLockStatus {
  authenticated: boolean;
  email: string;
  name: string;
  isAdmin: boolean;
  needsSetup: boolean;
  unlocked: boolean;
  passwordVersion: number;
}

export async function signPortalUnlockToken(payload: PortalUnlockPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function verifyPortalUnlockToken(token: string): Promise<PortalUnlockPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (typeof payload.userId === 'string' && typeof payload.passwordVersion === 'number') {
      return {
        userId: payload.userId,
        passwordVersion: payload.passwordVersion,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getPortalLockStatusForUser(
  user: { id: string; email: string; name: string } | null
): Promise<PortalLockStatus> {
  const security = await prisma.portalSecurity.findUnique({
    where: { id: 'default' },
    select: { passwordHash: true, passwordVersion: true },
  });

  const needsSetup = !security?.passwordHash;
  const passwordVersion = security?.passwordVersion ?? 0;

  if (!user) {
    return {
      authenticated: false,
      email: '',
      name: '',
      isAdmin: false,
      needsSetup,
      unlocked: false,
      passwordVersion,
    };
  }

  const isAdmin = isMainAdminEmail(user.email);
  let unlocked = false;

  if (!needsSetup) {
    const cookieStore = await cookies();
    const unlockToken = cookieStore.get(PORTAL_UNLOCK_COOKIE_NAME)?.value;
    if (unlockToken) {
      const unlockPayload = await verifyPortalUnlockToken(unlockToken);
      if (
        unlockPayload &&
        unlockPayload.userId === user.id &&
        unlockPayload.passwordVersion === passwordVersion
      ) {
        unlocked = true;
      }
    }
  }

  return {
    authenticated: true,
    email: user.email,
    name: user.name,
    isAdmin,
    needsSetup,
    unlocked,
    passwordVersion,
  };
}
