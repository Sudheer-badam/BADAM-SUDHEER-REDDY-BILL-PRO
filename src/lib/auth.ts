import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from './prisma';
import {
  MAIN_ADMIN_EMAILS,
  getPortalLockStatusForUser,
  isMainAdminEmail,
} from './portal-lock';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'super-secret-multi-shop-billing-jwt-key-change-in-prod'
);

export const SESSION_COOKIE_NAME = 'ms_billing_session';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (typeof payload.userId === 'string' && typeof payload.email === 'string') {
      return {
        userId: payload.userId,
        email: payload.email,
        name: typeof payload.name === 'string' ? payload.name : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns the OAuth-verified user identity even before the Portal Password Lock is unlocked.
 */
export async function getIdentityUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
    },
  });

  return user;
}

/**
 * Returns the fully unlocked workspace user. Enforces Portal Password Protection
 * across all protected API routes and shares shop access between both Main Admin emails.
 */
export async function getSessionUser() {
  const identity = await getIdentityUser();
  if (!identity) return null;

  const lockStatus = await getPortalLockStatusForUser(identity);
  if (!lockStatus.unlocked) {
    return null;
  }

  if (isMainAdminEmail(identity.email)) {
    const primaryAdminShop = await prisma.shop.findFirst({
      where: { owner: { email: { in: [...MAIN_ADMIN_EMAILS] } } },
      select: { ownerId: true },
      orderBy: { createdAt: 'asc' },
    });
    if (primaryAdminShop?.ownerId && primaryAdminShop.ownerId !== identity.id) {
      return {
        ...identity,
        id: primaryAdminShop.ownerId,
      };
    }
  }

  return identity;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}
