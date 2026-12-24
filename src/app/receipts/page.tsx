'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { BarcodeScannerModal } from '@/components/BarcodeScannerModal';
import { Search, Eye, Loader2, History, QrCode } from 'lucide-react';

interface ReceiptRow {
  id: string;
  formattedNumber: string;
  grandTotal: number;
  paymentMethod?: string;
  paymentStatus?: string;
  dueAmount?: number;
  createdAt: string;
  shop: { id: string; name: string };
  customer: { fullName: string; mobile: string };
}

export default function ReceiptHistoryPage() {
  const router = useRouter();
  const [receipts, setReceipts] = useState<ReceiptRow[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [scannerOpen, setScannerOpen] = useState(false);

  function handleReceiptQrScan(code: string) {
    const verifyMatch = code.match(/\/(?:verify|receipts)\/([a-zA-Z0-9_-]+)/);
    if (verifyMatch) {
      setScannerOpen(false);
      router.push(`/verify/${verifyMatch[1]}`);
      return { ok: true, message: 'Opening verified receipt...' };
    }
    setQ(code.trim());
    setScannerOpen(false);
    return { ok: true, message: `Searching receipts for: ${code}` };
  }

  const fetchReceipts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/receipts?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setReceipts(data.receipts || []);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Receipt History</h1>
          <p className="text-sm text-slate-500">
            Search receipts by receipt number, customer name, mobile, shop name, or product name.
          </p>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search receipt #, customer name, mobile, shop, or product..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shrink-0"
          >
            <QrCode className="w-4 h-4" />
            Scan Receipt QR
          </button>
        </div>

        <BarcodeScannerModal
          open={scannerOpen}
          onClose={() => setScannerOpen(false)}
          onScan={handleReceiptQrScan}
          title="Scan Receipt QR Code"
        />

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
            </div>
          ) : receipts.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              <History className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              No matching receipts found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b">
                  <tr>
                    <th className="px-4 py-3">Receipt #</th>
                    <th className="px-4 py-3">Shop</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Mobile</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {receipts.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-slate-900">#{r.formattedNumber}</td>
                      <td className="px-4 py-3 text-slate-700">{r.shop.name}</td>
                      <td className="px-4 py-3 text-slate-900">{r.customer.fullName}</td>
                      <td className="px-4 py-3 text-slate-600">{r.customer.mobile}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        {new Date(r.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full font-semibold ${
                            r.paymentStatus === 'PENDING'
                              ? 'bg-rose-100 text-rose-700'
                              : r.paymentStatus === 'PARTIAL'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {r.paymentMethod || 'CASH'} • {r.paymentStatus || 'PAID'}
                        </span>
                        {(r.dueAmount ?? 0) > 0 && (
                          <div className="text-[11px] text-rose-600 mt-0.5">
                            Due: ₹{r.dueAmount!.toFixed(2)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">₹{r.grandTotal.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/receipts/${r.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View / Print
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
