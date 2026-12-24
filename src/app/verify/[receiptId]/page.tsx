'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, Loader2, Printer, ShieldCheck, Download } from 'lucide-react';
import type { ReceiptData } from '@/components/A4Receipt';
import { ReceiptStamp } from '@/components/ReceiptStamp';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function VerifyReceiptPage() {
  const { receiptId } = useParams<{ receiptId: string }>();
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch(`/api/receipts/public/${receiptId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setReceipt(d?.receipt || null))
      .finally(() => setLoading(false));
  }, [receiptId]);

  async function handleDownloadPdfProof() {
    if (!cardRef.current || !receipt) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = 210;
      const pdfHeight = Math.round((canvas.height * pdfWidth) / canvas.width);
      const pdf = new jsPDF('p', 'mm', [pdfWidth, Math.max(140, pdfHeight + 10)]);
      pdf.addImage(imgData, 'PNG', 0, 5, pdfWidth, pdfHeight);
      pdf.save(`Verified-Receipt-${receipt.formattedNumber}.pdf`);
    } catch {
      window.print();
    } finally {
      setDownloading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full text-center space-y-2">
          <h1 className="text-lg font-bold text-slate-900">Receipt Not Found</h1>
          <p className="text-sm text-slate-500">
            This receipt link is invalid or the receipt was only a preview before saving.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Verified Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2.5 text-emerald-800">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <div className="font-bold text-sm">Verified Digital Receipt (Customer Copy)</div>
              <div className="text-xs text-emerald-700">
                Issued by {receipt.shop.name} • Receipt No: {receipt.formattedNumber}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleDownloadPdfProof}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
            >
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Download PDF Proof
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        {/* Receipt Card */}
        <div
          ref={cardRef}
          className="bg-white rounded-2xl border-2 border-slate-800 p-6 shadow-lg print:shadow-none space-y-5"
        >
          {/* Shop Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-start gap-3">
              {receipt.shop.logoUrl && (
                <img
                  src={receipt.shop.logoUrl}
                  alt={receipt.shop.name}
                  className="w-12 h-12 object-contain rounded-lg border border-slate-200"
                />
              )}
              <div>
                <h1 className="text-lg font-extrabold uppercase text-slate-900">{receipt.shop.name}</h1>
                <div className="inline-flex items-center gap-1.5 my-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[11px] font-bold uppercase">
                  <span className="text-emerald-300">Prop:</span>
                  <span>{receipt.shop.ownerName}</span>
                </div>
                <p className="text-xs text-slate-600">
                  {[
                    receipt.shop.address,
                    receipt.shop.village,
                    receipt.shop.mandal,
                    receipt.shop.district,
                    receipt.shop.state,
                  ]
                    .filter(Boolean)
                    .join(', ')}{' '}
                  - {receipt.shop.pinCode}
                </p>
                <p className="text-xs text-slate-600">
                  Ph: {receipt.shop.phone}
                  {receipt.shop.gstNumber ? ` | GSTIN: ${receipt.shop.gstNumber}` : ''}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                CUSTOMER COPY
              </span>
              <div className="text-sm font-bold text-slate-900 mt-1">
                Receipt No: {receipt.formattedNumber}
              </div>
              <div className="text-xs text-slate-500">
                {new Date(receipt.createdAt).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 font-bold uppercase text-slate-900">
                <span className="text-emerald-700">Customer:</span>
                <span>{receipt.customer.fullName}</span>
              </div>
              <div className="font-semibold text-slate-800">Phone: {receipt.customer.mobile}</div>
            </div>
            <div className="flex flex-wrap items-start justify-between gap-2 text-slate-700">
              <div>
                <span className="font-semibold">Address:</span>{' '}
                {[
                  receipt.customer.address,
                  receipt.customer.village,
                  receipt.customer.mandal,
                  receipt.customer.district,
                  receipt.customer.state,
                ]
                  .filter(Boolean)
                  .join(', ')}{' '}
                - {receipt.customer.pinCode}
              </div>
              <div className="font-semibold text-slate-800">
                Payment Mode: {(receipt.paymentMethod || 'CASH').replace(/_/g, ' ')}
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-left">
                  <th className="p-2 border-r border-slate-300">#</th>
                  <th className="p-2 border-r border-slate-300">Product</th>
                  <th className="p-2 text-right border-r border-slate-300">Qty</th>
                  <th className="p-2 text-right border-r border-slate-300">Rate</th>
                  <th className="p-2 text-right border-r border-slate-300">GST</th>
                  <th className="p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {receipt.items.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td className="p-2 border-r border-slate-200">{idx + 1}</td>
                    <td className="p-2 font-medium border-r border-slate-200">
                      {item.productBrand} {item.productName}
                    </td>
                    <td className="p-2 text-right border-r border-slate-200">{item.quantity}</td>
                    <td className="p-2 text-right border-r border-slate-200">₹{item.unitPrice.toFixed(2)}</td>
                    <td className="p-2 text-right border-r border-slate-200">
                      {item.gstPercentage}% (₹{item.taxAmount.toFixed(2)})
                    </td>
                    <td className="p-2 text-right font-semibold">₹{item.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Signature */}
          <div className="border-t border-slate-200 pt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="text-center">
              {receipt.shop.signature?.signatureDataUrl ? (
                <img
                  src={receipt.shop.signature.signatureDataUrl}
                  alt="Signature"
                  className="h-12 object-contain mx-auto"
                />
              ) : (
                <div className="h-12" />
              )}
              <div className="text-[11px] border-t border-slate-400 pt-1 px-4 font-medium">
                Authorized Signature
              </div>
            </div>

            <div className="relative w-64 text-xs space-y-1">
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-35 z-0">
                <ReceiptStamp
                  shopName={receipt.shop.name}
                  paymentStatus={receipt.paymentStatus}
                  paymentMethod={receipt.paymentMethod}
                />
              </div>
              <div className="relative z-10 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal:</span>
                <span>₹{receipt.subtotal.toFixed(2)}</span>
              </div>
              {receipt.isInterState ? (
                <div className="flex justify-between">
                  <span className="text-slate-600">IGST:</span>
                  <span>₹{receipt.igstAmount.toFixed(2)}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-600">CGST:</span>
                    <span>₹{receipt.cgstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">SGST:</span>
                    <span>₹{receipt.sgstAmount.toFixed(2)}</span>
                  </div>
                </>
              )}
              {receipt.discount > 0 && (
                <div className="flex justify-between text-rose-700">
                  <span>Discount:</span>
                  <span>-₹{receipt.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base border-t border-slate-300 pt-1.5">
                <span>Grand Total:</span>
                <span>₹{receipt.grandTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-700 pt-0.5">
                <span>
                  Status: <span className="font-bold">{receipt.paymentStatus || 'PAID'}</span>
                </span>
                <span>
                  Paid: ₹{(receipt.paidAmount ?? receipt.grandTotal).toFixed(2)}
                  {(receipt.dueAmount ?? 0) > 0 ? ` | Due: ₹${receipt.dueAmount!.toFixed(2)}` : ''}
                </span>
              </div>
              {receipt.paymentReference && (
                <div className="text-[10px] text-slate-500 text-right">Ref: {receipt.paymentReference}</div>
              )}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <span className="font-semibold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              Verified Digital Receipt Proof
            </span>
            <span className="font-mono">Verification ID: {receipt.id}</span>
          </div>

          <div className="text-center text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            &copy; 2027 Badam Sudheer Reddy Bill Pro. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
}
