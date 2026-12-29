'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { Receipt, Loader2, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';
import { getAuth, GoogleAuthProvider, OAuthProvider, signInWithPopup } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { TermsModalTrigger } from '@/components/TermsContent';
import { FestivalBadgeButton } from '@/components/FestivalLogo';

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        container: HTMLElement,
        params: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback': () => void;
        }
      ) => number;
    };
  }
}

const RECAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

export default function LoginPage() {
  const router = useRouter();
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'microsoft' | null>(null);
  const [error, setError] = useState('');
  const recaptchaRef = useRef<HTMLDivElement | null>(null);
  const renderedRef = useRef(false);

  function renderRecaptcha() {
    if (renderedRef.current || !recaptchaRef.current || !window.grecaptcha) return;
    window.grecaptcha.ready(() => {
      if (renderedRef.current || !recaptchaRef.current || !window.grecaptcha?.render) return;
      renderedRef.current = true;
      window.grecaptcha.render(recaptchaRef.current, {
        sitekey: RECAPTCHA_SITE_KEY,
        callback: (token: string) => {
          setCaptchaToken(token);
          setError('');
        },
        'expired-callback': () => {
          setCaptchaToken(null);
        },
      });
    });
  }

  useEffect(() => {
    if (window.grecaptcha?.render) {
      renderRecaptcha();
    }
  }, []);

  async function handleOAuthLogin(providerType: 'google' | 'microsoft') {
    if (!captchaToken) {
      setError('Please complete the Google reCAPTCHA verification first.');
      return;
    }
    setError('');
    setLoadingProvider(providerType);
    try {
      const auth = getAuth(firebaseApp);
      const provider =
        providerType === 'google' ? new GoogleAuthProvider() : new OAuthProvider('microsoft.com');

      const result = await signInWithPopup(auth, provider);
      const email = result.user.email;
      const name = result.user.displayName || 'Badam Sudheer Reddy';

      const res = await fetch('/api/auth/oauth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, captchaToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign in failed.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'OAuth sign-in was cancelled or failed.';
      setError(message);
    } finally {
      setLoadingProvider(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Navy Branding Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 text-white p-8 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg mb-5 overflow-hidden">
            <img
              src="/owner-avatar.jpg"
              alt="Badam Sudheer Reddy"
              className="w-full h-full object-cover rounded-full"
            />
          </div>

          <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-semibold tracking-widest uppercase text-blue-200 mb-3">
            MULTI-SHOP • BILLING & INVENTORY
          </span>

          <h1 className="text-xl font-extrabold tracking-tight uppercase leading-snug mb-3 !text-white">
            BADAM SUDHEER REDDY BILL PRO
          </h1>

          <p className="text-xs text-slate-300 leading-relaxed mb-6">
            Centralized multi-shop GST billing ledger, instant A4 receipt printing, and real-time inventory management for Badam Sudheer Reddy.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] text-slate-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              GST Verified
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] text-slate-200">
              <Lock className="w-3.5 h-3.5 text-blue-300" />
              OAuth Secured
            </span>
          </div>

          <div className="mb-5">
            <FestivalBadgeButton compact />
          </div>

          <div className="w-full border-t border-white/15 pt-4 flex items-center justify-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-xs font-bold text-emerald-300">
              B
            </div>
            <span className="text-xs font-bold tracking-wider uppercase text-white">
              BADAM SUDHEER REDDY
            </span>
          </div>
        </div>

        {/* Right Sign-In Panel */}
        <div className="md:col-span-7 p-8 md:p-10 flex flex-col justify-center">
          <div className="mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              OAuth + reCAPTCHA + Portal Password Lock
            </span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Sign In to Portal</h2>
          <p className="text-sm text-slate-500 mb-6">
            Step 1: Verify reCAPTCHA and sign in via Google or Microsoft. Step 2: Enter the Portal Access Password to unlock.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          {/* Real Google reCAPTCHA v2 Widget */}
          <Script
            src="https://www.google.com/recaptcha/api.js?render=explicit"
            strategy="afterInteractive"
            onLoad={renderRecaptcha}
          />
          <div className="mb-5 flex justify-center">
            <div ref={recaptchaRef} />
          </div>

          {/* Google & Microsoft Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleOAuthLogin('google')}
              disabled={loadingProvider !== null}
              className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-3 shadow-sm"
            >
              {loadingProvider === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => handleOAuthLogin('microsoft')}
              disabled={loadingProvider !== null}
              className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-3 shadow-sm"
            >
              {loadingProvider === 'microsoft' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 23 23">
                  <path fill="#f35325" d="M1 1h10v10H1z" />
                  <path fill="#81bc06" d="M12 1h10v10H12z" />
                  <path fill="#05a6f0" d="M1 12h10v10H1z" />
                  <path fill="#ffba08" d="M12 12h10v10H12z" />
                </svg>
              )}
              Continue with Microsoft
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            By signing in, you agree to our{' '}
            <TermsModalTrigger
              label="Terms & Conditions • Privacy Policy"
              className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
            />
          </p>
          <p className="mt-3 text-center text-xs text-slate-500 font-medium">
            &copy; 2027 Badam Sudheer Reddy Bill Pro. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
