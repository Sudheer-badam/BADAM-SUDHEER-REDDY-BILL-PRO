'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { getPasswordStrength, usePortalSecurity } from '@/components/PortalSecurityGate';
import {
  Settings,
  ArrowRight,
  Loader2,
  ShieldCheck,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';

interface Shop {
  id: string;
  name: string;
  ownerName: string;
  district: string;
  state: string;
}

export default function SettingsPage() {
  const { lockStatus, refreshLockStatus, lockPortalNow } = usePortalSecurity();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const strength = getPasswordStrength(newPassword);

  useEffect(() => {
    fetch('/api/shops')
      .then((r) => r.json())
      .then((d) => setShops(d.shops || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (!currentPassword) {
      setPassError('Please enter your current portal password.');
      return;
    }
    if (newPassword.length < 4) {
      setPassError('New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError('New passwords do not match.');
      return;
    }

    setSavingPass(true);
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
        setPassError(data.error || 'Failed to update portal password.');
      } else {
        setPassSuccess(
          data.message || 'Portal password updated! All other logged-in sessions are now locked out.'
        );
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        await refreshLockStatus();
      }
    } catch {
      setPassError('Network error while changing password.');
    } finally {
      setSavingPass(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Security &amp; Shop Settings</h1>
          <p className="text-sm text-slate-500">
            Manage portal password protection, main admin access, shop branding, digital signatures, and GST defaults.
          </p>
        </div>

        {/* Portal Password Security Section */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-5 py-4 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <div>
                <h2 className="font-semibold text-sm !text-white">
                  Portal Password Protection
                  {lockStatus?.passwordVersion ? ` (v${lockStatus.passwordVersion})` : ''}
                </h2>
                <p className="text-xs text-slate-300">
                  Main Admin Emails: badamsudheerreddy@gmail.com &amp; 2300033278@kluniversity.in
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={lockPortalNow}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock Portal Now
            </button>
          </div>

          <div className="p-5">
            {lockStatus?.isAdmin ? (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="text-xs text-slate-600">
                  Signed in as Main Admin Controller:{' '}
                  <span className="font-mono font-semibold text-slate-900">{lockStatus.email}</span>.
                  Changing the portal password automatically invalidates every other active browser session.
                </div>

                {passError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {passError}
                  </div>
                )}
                {passSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{passSuccess}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Current Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Current password"
                        required
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-9 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle password visibility"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      New Password *
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 4 characters"
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    {newPassword && (
                      <div className="mt-1.5 space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full transition-all ${strength.barClass} ${strength.widthClass}`} />
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Strength: <strong>{strength.label}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Confirm New Password *
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPass}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50"
                  >
                    {savingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                    Change Portal Password
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-xs text-slate-600">
                Portal password changes are restricted to Main Admin accounts (
                <span className="font-mono">badamsudheerreddy@gmail.com</span> &amp;{' '}
                <span className="font-mono">2300033278@kluniversity.in</span>).
              </div>
            )}
          </div>
        </div>

        {/* Shops list */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-800">Shop Branding &amp; Billing Configuration</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
            </div>
          ) : shops.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No shops found.{' '}
              <Link href="/shops/new" className="text-emerald-600 font-medium underline">
                Add a shop first
              </Link>
              .
            </div>
          ) : (
            <div className="space-y-3">
              {shops.map((s) => (
                <Link
                  key={s.id}
                  href={`/shops/${s.id}`}
                  className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-400 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                      <Settings className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{s.name}</div>
                      <div className="text-xs text-slate-500">
                        Owner: {s.ownerName} • {s.district}, {s.state}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
