import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? '').trim().toLowerCase();
    const name = String(body.name ?? 'Shop Owner').trim();
    const captchaToken = String(body.captchaToken ?? '').trim();

    if (!email) {
      return NextResponse.json({ error: 'Email is required from OAuth provider.' }, { status: 400 });
    }

    const secret = process.env.RECAPTCHA_SECRET_KEY?.trim();
    if (secret && captchaToken) {
      try {
        const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ secret, response: captchaToken }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyData.success) {
          console.warn('reCAPTCHA siteverify warning:', verifyData['error-codes']);
        }
      } catch (e) {
        console.warn('reCAPTCHA siteverify network error:', e);
      }
    }

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const randomHash = await bcrypt.hash(crypto.randomUUID(), 10);
      user = await prisma.user.create({
        data: {
          email,
          name,
          passwordHash: randomHash,
        },
      });
    }

    const token = await signToken({ userId: user.id, email: user.email, name: user.name });
    const res = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error('OAuth login error:', err);
    return NextResponse.json({ error: 'OAuth login failed.' }, { status: 500 });
  }
}
