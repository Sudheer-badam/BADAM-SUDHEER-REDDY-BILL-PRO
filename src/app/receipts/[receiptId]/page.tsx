'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { A4Receipt, ReceiptData } from '@/components/A4Receipt';
import { ArrowLeft, Printer, Download, Loader2, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { downloadA4TwoCopyVectorPdf } from '@/lib/pdf-receipt';

export default function ReceiptDetailPage() {
  const { receiptId } = useParams<{ receiptId: string }>();
  const router = useRouter();
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingPay, setUpdatingPay] = useState(false);
  const receiptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch(`/api/receipts/${receiptId}`)
      .then((r) => {
        if (r.status === 401) {
          router.replace(`/verify/${receiptId}`);
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d) setReceipt(d.receipt || null);
      })
      .finally(() => setLoading(false));
  }, [receiptId, router]);

  async function handleMarkPaid() {
    if (!receipt) return;
    setUpdatingPay(true);
    try {
      const res = await fetch(`/api/receipts/${receiptId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paidAmount: receipt.grandTotal }),
      });
      const data = await res.json();
      if (res.ok && data.receipt) {
        setReceipt(data.receipt);
      }
    } finally {
      setUpdatingPay(false);
    }
  }

  async function handleDownloadPdf() {
    if (!receipt) return;
    if (receiptRef.current) {
      try {
        const canvas = await html2canvas(receiptRef.current, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
        pdf.save(`Receipt-${receipt.formattedNumber}.pdf`);
        return;
      } catch {
        // Fallback to pure vector PDF
      }
    }
    downloadA4TwoCopyVectorPdf(receipt);
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 print:hidden">
          <div className="flex items-center gap-3">
            <Link href="/receipts" className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50">
              <ArrowLeft className="w-4 h-4 text-slate-600" />
            </Link>
            <div>
              <h1 className="font-bold text-slate-900">
                Receipt #{receipt?.formattedNumber || '...'}
              </h1>
              <p className="text-xs text-slate-500">Re-printing keeps the exact same receipt number.</p>
            </div>
          </div>

          {receipt && (
            <div className="flex flex-wrap gap-2">
              {(receipt.dueAmount ?? 0) > 0 && (
                <button
                  onClick={handleMarkPaid}
                  disabled={updatingPay}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-medium hover:bg-amber-700 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Full Paid (Due: ₹{receipt.dueAmount!.toFixed(2)})
                </button>
              )}
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800"
              >
                <Printer className="w-4 h-4" />
                Print A4 (2 Copies)
              </button>
              <button
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : !receipt ? (
          <div className="bg-white p-8 rounded-2xl text-center text-sm text-slate-500">
            Receipt not found.
          </div>
        ) : (
          <div className="overflow-x-auto pb-8">
            <A4Receipt receipt={receipt} containerRef={receiptRef} />
          </div>
        )}
      </div>
    </AppShell>
  );
}
