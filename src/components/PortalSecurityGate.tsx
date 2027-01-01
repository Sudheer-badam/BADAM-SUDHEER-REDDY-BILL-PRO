'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getAuth, signOut } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { TermsModalTrigger } from '@/components/TermsContent';
import { OwnerFestivalAvatar } from '@/components/FestivalLogo';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  LogOut,
} from 'lucide-react';

export interface ClientPortalLockStatus {
  authenticated: boolean;
  email: string;
  name: string;
  isAdmin: boolean;
  needsSetup: boolean;
  unlocked: boolean;
  passwordVersion: number;
}

interface PortalSecurityContextValue {
  lockStatus: ClientPortalLockStatus | null;
  refreshLockStatus: () => Promise<void>;
  lockPortalNow: () => Promise<void>;
}

const PortalSecurityContext = createContext<PortalSecurityContextValue>({
  lockStatus: null,
  refreshLockStatus: async () => {},
  lockPortalNow: async () => {},
});

export function usePortalSecurity() {
  return useContext(PortalSecurityContext);
}

export function getPasswordStrength(pw: string): {
  label: string;
  barClass: string;
  widthClass: string;
} {
  if (!pw) return { label: '', barClass: 'bg-slate-200', widthClass: 'w-0' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { label: 'Weak', barClass: 'bg-rose-500', widthClass: 'w-1/3' };
  if (score <= 3) return { label: 'Good', barClass: 'bg-amber-500', widthClass: 'w-2/3' };
  return { label: 'Strong', barClass: 'bg-emerald-500', widthClass: 'w-full' };
}

function isPublicRoute(pathname: string): boolean {
  if (pathname === '/login' || pathname === '/register' || pathname === '/terms') return true;
  if (pathname.startsWith('/verify/')) return true;
  if (pathname.startsWith('/mobile-scan/')) return true;
  return false;
}

function PortalLockScreen({
  status,
  onUnlocked,
}: {
  status: ClientPortalLockStatus;
  onUnlocked: () => Promise<void>;
}) {
  const router = useRouter();
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'unlock' | 'change'>('unlock');
  const [password, setPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [deniedFlash, setDeniedFlash] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);

  const strength = getPasswordStrength(newPassword);

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(Boolean(e.getModifierState?.('CapsLock')));
  };

  async function handleSignOut() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      await signOut(getAuth(firebaseApp)).catch(() => undefined);
    } finally {
      router.push('/login');
      router.refresh();
    }
  }

  async function handleSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/portal-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setup', password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not set portal password.');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      await onUnlocked();
    } catch {
      setError('Network error while setting password.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUnlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) {
      setError('Please enter the portal password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setDeniedFlash(false);
    try {
      const res = await fetch('/api/auth/portal-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unlock', password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setDeniedFlash(true);
        setAttemptCount((c) => c + 1);
        setError(data.error || 'Incorrect Person — Wrong password entered. Please try again.');
        setPassword('');
        setTimeout(() => passwordInputRef.current?.focus(), 40);
        return;
      }
      setPassword('');
      await onUnlocked();
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleChangePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setDeniedFlash(false);
    if (!currentPassword) {
      setError('Enter your current portal password first.');
      return;
    }
    if (newPassword.length < 4) {
      setError('New password must be at least 4 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/portal-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change',
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDeniedFlash(true);
        setError(data.error || 'Failed to update portal password.');
        return;
      }
      setSuccessMsg(data.message || 'Password updated! Unlocking portal...');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await onUnlocked();
    } catch {
      setError('Network error while changing password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh w-full flex flex-col justify-between bg-slate-950 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.26),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.20),_transparent_50%)] px-4 py-6 sm:py-8">
      <div className="flex-1 flex items-center justify-center">
        <div
          className={`w-full max-w-md rounded-2xl border border-slate-800/80 bg-white shadow-2xl overflow-hidden transition-all ${
            deniedFlash ? 'ring-2 ring-rose-500/80' : ''
          }`}
        >
          {/* Dark Navy Header */}
          <div className="bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 px-6 py-6 text-white text-center space-y-3">
            <div className="flex items-start justify-center gap-3">
              <OwnerFestivalAvatar
                className="h-12 w-12 rounded-full bg-white p-0.5 shadow-md ring-2 ring-blue-400/60"
                showFestivalName
                nameClassName="text-[11px] font-semibold text-amber-300 text-center max-w-[140px] leading-tight"
              />
              <div
                className={`h-12 w-12 rounded-full ring-2 flex items-center justify-center ${
                  deniedFlash ? 'bg-rose-500/20 ring-rose-400/70' : 'bg-white/10 ring-white/30'
                }`}
              >
                {deniedFlash ? (
                  <ShieldAlert className="h-6 w-6 text-rose-300" />
                ) : (
                  <Lock className="h-6 w-6 text-blue-200" />
                )}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-blue-200">
                BADAM SUDHEER REDDY BILL PRO • Protected Portal
              </div>
              <h1 className="text-xl font-bold tracking-tight mt-1 !text-white">
                {status.needsSetup
                  ? status.isAdmin
                    ? 'Create Portal Lock Password'
                    : 'Portal Setup Pending'
                  : mode === 'change'
                  ? 'Admin Change Portal Password'
                  : 'Enter Portal Password'}
              </h1>
            </div>

            <div className="flex flex-col items-center gap-1.5 pt-1">
              <span className="text-xs text-slate-200 font-mono truncate max-w-full px-2">
                {status.email}
              </span>
              {status.isAdmin ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                  <ShieldCheck className="h-3 w-3" />
                  Main Admin Controller
                  {status.passwordVersion > 0 ? ` • v${status.passwordVersion}` : ''}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/40">
                  Verified Mail • Portal Password Required
                </span>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {deniedFlash && error && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-rose-900 space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm text-rose-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  INCORRECT PERSON — ACCESS DENIED
                </div>
                <p className="text-xs text-rose-700">{error}</p>
                {attemptCount > 0 && (
                  <p className="text-[11px] font-mono text-rose-600">
                    Attempt #{attemptCount} blocked • You can try again anytime.
                  </p>
                )}
              </div>
            )}

            {!deniedFlash && error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {capsLockOn && (
              <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-800 font-medium">
                Caps Lock is ON — passwords are case-sensitive.
              </div>
            )}

            {status.needsSetup ? (
              status.isAdmin ? (
                <form onSubmit={handleSetupSubmit} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Welcome, Admin. Create a portal lock password to protect all shops, products, billing records, and receipts. Everyone signing in via email must enter this password to unlock.
                  </p>

                  <div className="space-y-1.5">
                    <label htmlFor="init-portal-pass" className="block text-xs font-semibold text-slate-700">
                      New Portal Password
                    </label>
                    <div className="relative">
                      <input
                        id="init-portal-pass"
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        onKeyUp={handleKeyUp}
                        placeholder="Enter password (min 4 characters)"
                        autoFocus
                        required
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {newPassword && (
                      <div className="space-y-1 pt-1">
                        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full transition-all ${strength.barClass} ${strength.widthClass}`} />
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Strength: <strong>{strength.label}</strong>
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="init-portal-confirm" className="block text-xs font-semibold text-slate-700">
                      Confirm Password
                    </label>
                    <input
                      id="init-portal-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onKeyUp={handleKeyUp}
                      placeholder="Re-enter password"
                      required
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                    Set Password &amp; Unlock Portal
                  </button>
                </form>
              ) : (
                <div className="text-center space-y-3 py-2">
                  <p className="text-sm text-slate-600">
                    The Main Admin has not set a portal password yet. Please sign in with a Main Admin email or ask the administrator to initialize it first.
                  </p>
                </div>
              )
            ) : mode === 'change' && status.isAdmin ? (
              <form onSubmit={handleChangePasswordSubmit} className="space-y-3.5">
                <p className="text-xs text-slate-600">
                  Changing the password immediately locks out all other logged-in users so they cannot continue using the old password.
                </p>

                <div className="space-y-1.5">
                  <label htmlFor="chg-current" className="block text-xs font-semibold text-slate-700">
                    Current Password
                  </label>
                  <input
                    id="chg-current"
                    type={showPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    onKeyUp={handleKeyUp}
                    placeholder="Enter current password"
                    autoFocus
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="chg-new" className="block text-xs font-semibold text-slate-700">
                    New Password
                  </label>
                  <input
                    id="chg-new"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    onKeyUp={handleKeyUp}
                    placeholder="Enter new password (min 4 characters)"
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {newPassword && (
                    <div className="space-y-1 pt-0.5">
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full transition-all ${strength.barClass} ${strength.widthClass}`} />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Strength: <strong>{strength.label}</strong>
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="chg-confirm" className="block text-xs font-semibold text-slate-700">
                    Confirm New Password
                  </label>
                  <input
                    id="chg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyUp={handleKeyUp}
                    placeholder="Re-enter new password"
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showPassword ? 'Hide' : 'Show'} passwords
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('unlock');
                      setError(null);
                      setDeniedFlash(false);
                    }}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Back to Unlock
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Update Password &amp; Unlock
                </button>
              </form>
            ) : (
              <form onSubmit={handleUnlockSubmit} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Your email is verified. Enter the portal access password below to open your protected billing &amp; inventory portal.
                </p>

                <div className="space-y-1.5">
                  <label htmlFor="portal-password" className="block text-xs font-semibold text-slate-700">
                    Portal Access Password
                  </label>
                  <div className="relative">
                    <input
                      ref={passwordInputRef}
                      id="portal-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={handleKeyUp}
                      placeholder="Enter portal password"
                      autoFocus
                      required
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlock className="h-4 w-4" />}
                  Unlock &amp; Open Portal
                </button>

                {status.isAdmin && (
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('change');
                        setError(null);
                        setDeniedFlash(false);
                      }}
                      className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Admin: Change Portal Password
                    </button>
                  </div>
                )}
              </form>
            )}

            <div className="border-t pt-3 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">Wrong account?</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-6 text-center text-xs font-medium tracking-wide text-slate-400 space-y-1.5">
        <div>&copy; 2027 Badam Sudheer Reddy Bill Pro. All rights reserved.</div>
        <div>
          <TermsModalTrigger
            label="Terms & Conditions & Portal Security Policy"
            className="text-[11px] font-medium text-blue-300 hover:text-blue-200 hover:underline underline-offset-2 cursor-pointer"
          />
        </div>
      </footer>
    </div>
  );
}

export function PortalSecurityGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [lockStatus, setLockStatus] = useState<ClientPortalLockStatus | null>(null);
  const [checking, setChecking] = useState(true);

  const publicPage = isPublicRoute(pathname);

  const refreshLockStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/portal-lock', { cache: 'no-store' });
      if (res.ok) {
        const data: ClientPortalLockStatus = await res.json();
        setLockStatus(data);
        return;
      }
    } catch {
      // ignore transient network glitch
    } finally {
      setChecking(false);
    }
  }, []);

  const lockPortalNow = useCallback(async () => {
    await fetch('/api/auth/portal-lock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'lock' }),
    }).catch(() => undefined);
    await refreshLockStatus();
  }, [refreshLockStatus]);

  useEffect(() => {
    if (publicPage) {
      setChecking(false);
      return;
    }
    refreshLockStatus();
  }, [publicPage, pathname, refreshLockStatus]);

  // Periodically check so password changes by Main Admin immediately lock out other sessions
  useEffect(() => {
    if (publicPage || !lockStatus?.authenticated) return;

    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshLockStatus();
      }
    }, 15000);
    const onFocus = () => refreshLockStatus();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [publicPage, lockStatus?.authenticated, refreshLockStatus]);

  useEffect(() => {
    if (!publicPage && !checking && lockStatus && !lockStatus.authenticated) {
      router.replace('/login');
    }
  }, [publicPage, checking, lockStatus, router]);

  if (publicPage) {
    return (
      <PortalSecurityContext.Provider value={{ lockStatus, refreshLockStatus, lockPortalNow }}>
        {children}
      </PortalSecurityContext.Provider>
    );
  }

  if (checking || !lockStatus) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-indigo-600" />
        <p className="text-xs font-medium text-slate-500">
          Verifying authentication &amp; portal security...
        </p>
      </div>
    );
  }

  if (!lockStatus.authenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <p className="text-xs font-medium text-slate-500">Redirecting to secure sign-in...</p>
      </div>
    );
  }

  if (!lockStatus.unlocked) {
    return (
      <PortalSecurityContext.Provider value={{ lockStatus, refreshLockStatus, lockPortalNow }}>
        <PortalLockScreen status={lockStatus} onUnlocked={refreshLockStatus} />
      </PortalSecurityContext.Provider>
    );
  }

  return (
    <PortalSecurityContext.Provider value={{ lockStatus, refreshLockStatus, lockPortalNow }}>
      {children}
    </PortalSecurityContext.Provider>
  );
}
