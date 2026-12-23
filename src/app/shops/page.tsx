'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { Store, PlusCircle, Receipt, Settings, Loader2 } from 'lucide-react';

interface Shop {
  id: string;
  name: string;
  ownerName: string;
  logoUrl?: string | null;
  district: string;
  state: string;
  phone: string;
  gstNumber?: string | null;
  _count: { products: number; customers: number; receipts: number };
}

export default function ShopsPage() {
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
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Shops</h1>
            <p className="text-sm text-slate-500">Each shop maintains independent products, customers, and receipts.</p>
          </div>
          <Link
            href="/shops/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium"
          >
            <PlusCircle className="w-4 h-4" />
            Add New Shop
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
          </div>
        ) : shops.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Store className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="font-semibold text-slate-800">No shops registered yet</h2>
            <p className="text-sm text-slate-500 mt-1 mb-4">Create your first shop to start managing inventory and billing.</p>
            <Link
              href="/shops/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium"
            >
              Add New Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {shops.map((shop) => (
              <div key={shop.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-3.5">
                    {shop.logoUrl ? (
                      <img src={shop.logoUrl} alt={shop.name} className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-slate-50" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900 truncate">{shop.name}</h3>
                      <p className="text-xs text-slate-500">Owner: {shop.ownerName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {shop.district}, {shop.state} • {shop.phone}
                      </p>
                      {shop.gstNumber && (
                        <span className="inline-block mt-1 text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-mono">
                          GST: {shop.gstNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-center">
                    <div>
                      <div className="text-base font-bold text-slate-900">{shop._count.products}</div>
                      <div className="text-xs text-slate-500">Products</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-900">{shop._count.customers}</div>
                      <div className="text-xs text-slate-500">Customers</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-900">{shop._count.receipts}</div>
                      <div className="text-xs text-slate-500">Receipts</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                  <Link
                    href={`/billing?shopId=${shop.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    New Receipt
                  </Link>
                  <Link
                    href={`/shops/${shop.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-medium"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Manage Shop
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
