'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { Settings, ArrowRight, Loader2 } from 'lucide-react';

interface Shop {
  id: string;
  name: string;
  ownerName: string;
  district: string;
  state: string;
}

export default function SettingsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/shops')
      .then((r) => r.json())
      .then((d) => setShops(d.shops || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shop & Billing Settings</h1>
          <p className="text-sm text-slate-500">Select a shop to configure its branding, digital signature, GST defaults, and receipt numbering.</p>
        </div>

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
    </AppShell>
  );
}
