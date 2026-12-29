import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { TermsSectionsGrid } from '@/components/TermsContent';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms & Conditions | BILL PRO | BADAM SUDHEER REDDY | 2027',
  description:
    'Official Terms & Conditions, GST Billing Policy, and Two-Step Portal Security Policy for Badam Sudheer Reddy Bill Pro.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Executive Header */}
        <header className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-6 sm:p-8 shadow-xl border border-indigo-400/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src="/owner-avatar.jpg"
                alt="Badam Sudheer Reddy"
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-400/70 shadow-md shrink-0"
              />
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Official Portal Policy • 2027 Edition
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5 !text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-300 shrink-0" />
                  Terms &amp; Conditions
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  BADAM SUDHEER REDDY BILL PRO — Multi-Shop GST Billing, Receipts &amp; Inventory Management
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Portal
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </header>

        {/* Notice Strip */}
        <div className="rounded-2xl bg-white border border-slate-200 px-5 py-4 text-xs sm:text-sm text-slate-600 flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <span>
            Effective Year: <strong className="text-slate-900">2026–2027</strong> • Main Admin Controllers:{' '}
            <span className="font-mono text-slate-800">badamsudheerreddy@gmail.com</span>,{' '}
            <span className="font-mono text-slate-800">2300033278@kluniversity.in</span>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            Active Policy
          </span>
        </div>

        {/* 8 Clauses */}
        <TermsSectionsGrid />

        {/* Footer */}
        <footer className="rounded-2xl bg-white border border-slate-200 px-5 py-4 text-center text-xs text-slate-500">
          &copy; 2027 <strong className="text-slate-800">Badam Sudheer Reddy Bill Pro</strong>. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
