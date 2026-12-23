'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppShell } from '@/components/AppShell';
import { Loader2 } from 'lucide-react';

interface Shop {
  id: string;
  name: string;
}

interface ReportData {
  shopWise: Array<{ shopId: string; shopName: string; receiptCount: number; totalSales: number }>;
  dailyTotals: Array<{ date: string; total: number }>;
  monthlyTotals: Array<{ month: string; total: number }>;
  productSales: Array<{ productName: string; productBrand: string; quantity: number; revenue: number }>;
  lowStock: Array<{ id: string; name: string; brand: string; sku: string; shopName: string; quantity: number }>;
  totalInventoryCount: number;
}

export default function ReportsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [shopId, setShopId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/shops')
      .then((r) => r.json())
      .then((d) => setShops(d.shops || []));
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (shopId) params.set('shopId', shopId);
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const res = await fetch(`/api/reports?${params.toString()}`);
      const d = await res.json();
      setData(d);
    } finally {
      setLoading(false);
    }
  }, [shopId, from, to]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
            <p className="text-sm text-slate-500">Filter billing totals, product sales, and inventory by shop and date range.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={shopId}
              onChange={(e) => setShopId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">All Shops</option>
              {shops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        {loading || !data ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Shop-wise */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h2 className="font-semibold text-slate-900 mb-3">Shop-Wise Sales & Receipt Count</h2>
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 border-b">
                  <tr>
                    <th className="py-2">Shop</th>
                    <th className="py-2">Receipts</th>
                    <th className="py-2 text-right">Total Sales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.shopWise.map((s) => (
                    <tr key={s.shopId}>
                      <td className="py-2 font-medium">{s.shopName}</td>
                      <td className="py-2">{s.receiptCount}</td>
                      <td className="py-2 text-right font-semibold text-emerald-700">₹{s.totalSales.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Product-wise */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h2 className="font-semibold text-slate-900 mb-3">Top Product-Wise Sales</h2>
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 border-b">
                  <tr>
                    <th className="py-2">Product</th>
                    <th className="py-2">Qty Sold</th>
                    <th className="py-2 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.productSales.map((p, i) => (
                    <tr key={i}>
                      <td className="py-2 font-medium">
                        {p.productBrand} {p.productName}
                      </td>
                      <td className="py-2">{p.quantity}</td>
                      <td className="py-2 text-right font-semibold">₹{p.revenue.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Daily Totals */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h2 className="font-semibold text-slate-900 mb-3">Daily Billing Totals</h2>
              <div className="space-y-2 max-h-60 overflow-y-auto text-sm">
                {data.dailyTotals.map((d) => (
                  <div key={d.date} className="flex justify-between py-1 border-b border-slate-100">
                    <span>{d.date}</span>
                    <span className="font-semibold">₹{d.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly Totals */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h2 className="font-semibold text-slate-900 mb-3">Monthly Billing Totals</h2>
              <div className="space-y-2 max-h-60 overflow-y-auto text-sm">
                {data.monthlyTotals.map((m) => (
                  <div key={m.month} className="flex justify-between py-1 border-b border-slate-100">
                    <span>{m.month}</span>
                    <span className="font-semibold">₹{m.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
