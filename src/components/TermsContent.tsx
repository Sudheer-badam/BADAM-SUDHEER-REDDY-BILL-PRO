'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  ShieldCheck,
  Receipt,
  Boxes,
  QrCode,
  Sparkles,
  Lock,
  Scale,
  X,
  ExternalLink,
  FileText,
} from 'lucide-react';

export interface TermsSection {
  number: string;
  title: string;
  icon: React.ElementType;
  accent: string;
  body: string;
}

export const TERMS_SECTIONS: TermsSection[] = [
  {
    number: '01',
    title: 'Portal Purpose & Ownership',
    icon: Building2,
    accent: 'text-blue-600 bg-blue-50 border-blue-200',
    body: 'BADAM SUDHEER REDDY BILL PRO ("Bill Pro") is a multi-shop GST billing, A4 two-copy receipt generation, customer management, and real-time inventory tracking platform operated for Badam Sudheer Reddy and authorized shop administrators.',
  },
  {
    number: '02',
    title: 'Two-Step Authentication & Portal Password Protection',
    icon: ShieldCheck,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    body: 'Access to protected portal routes and APIs requires both (a) verified Google or Microsoft OAuth sign-in protected by Google reCAPTCHA, and (b) unlocking the portal access password. Main Admin Controller privileges (initial password setup and password updates) are restricted strictly to badamsudheerreddy@gmail.com and 2300033278@kluniversity.in.',
  },
  {
    number: '03',
    title: 'GST Billing, Tax Computation & Statutory Compliance',
    icon: Receipt,
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    body: 'Bill Pro automatically computes intra-state CGST + SGST and inter-state IGST, tax-inclusive or tax-exclusive line totals, discounts, and sequential invoice numbering per shop. Shop owners remain responsible for verifying GSTIN details, HSN/tax rates, and official GST returns.',
  },
  {
    number: '04',
    title: 'Inventory Deductions & Live Stock Price Monitor',
    icon: Boxes,
    accent: 'text-amber-600 bg-amber-50 border-amber-200',
    body: 'Inventory quantities adjust automatically upon confirmed receipt creation and manual stock adjustments, logged with an audit trail. The Live Stock Price Mini Screen displays estimated retail inventory valuation (selling price multiplied by available units) in real time.',
  },
  {
    number: '05',
    title: 'QR Code Receipt Verification & Customer Proof',
    icon: QrCode,
    accent: 'text-cyan-600 bg-cyan-50 border-cyan-200',
    body: 'Every generated A4 receipt includes a verification QR code linking to a public read-only verification page where customers can inspect invoice details, payment status, and download/print proof copies without exposing private portal admin controls.',
  },
  {
    number: '06',
    title: 'AI Camera Scanner & Phone QR Sync',
    icon: Sparkles,
    accent: 'text-violet-600 bg-violet-50 border-violet-200',
    body: 'Mobile photo sync sessions generated for product scanning expire automatically after 20 minutes. When AI Vision or OCR extracts brand, model, weight, batch code, manufacturing/expiry dates, or MRP values, the operator must review and confirm accuracy before saving stock.',
  },
  {
    number: '07',
    title: 'Data Privacy, Security & Permitted Use',
    icon: Lock,
    accent: 'text-rose-600 bg-rose-50 border-rose-200',
    body: 'Authentication tokens and portal unlock states are stored using signed HTTP-only cookies, and optional API keys are saved strictly per shop configuration. Unauthorized scraping, credential sharing, brute-force attempts, or bypassing access controls is strictly prohibited.',
  },
  {
    number: '08',
    title: 'Limitation of Liability & Policy Updates',
    icon: Scale,
    accent: 'text-slate-700 bg-slate-100 border-slate-300',
    body: 'The platform is provided on an "as-is" basis for shop billing and inventory workflows. Administrators may update security controls, access policies, or these Terms & Conditions at any time, and continued use constitutes acceptance of the current terms.',
  },
];

export function TermsSectionsGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {TERMS_SECTIONS.map((sec) => {
        const Icon = sec.icon;
        return (
          <article
            key={sec.number}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${sec.accent}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                  Clause {sec.number}
                </span>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{sec.title}</h3>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{sec.body}</p>
          </article>
        );
      })}
    </div>
  );
}

export function TermsModalTrigger({
  label = 'Terms & Conditions • Privacy Policy',
  className = 'text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer',
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden">
          <div className="bg-slate-50 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-300 overflow-hidden text-left">
            <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src="/owner-avatar.jpg"
                  alt="Badam Sudheer Reddy"
                  className="w-9 h-9 rounded-full object-cover border border-white/30"
                />
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-blue-200 font-semibold">
                    BADAM SUDHEER REDDY BILL PRO • 2027
                  </div>
                  <h2 className="text-base font-bold !text-white flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    Terms &amp; Conditions &amp; Portal Security Policy
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white"
                aria-label="Close Terms and Conditions"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <TermsSectionsGrid />
            </div>

            <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <Link
                href="/terms"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Dedicated Terms Page
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
              >
                I Understand &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
