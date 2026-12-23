'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { A4Receipt, ReceiptData } from '@/components/A4Receipt';
import { ArrowLeft, Printer, Download, Loader2, MessageCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function ReceiptDetailPage() {
  const { receiptId } = useParams<{ receiptId: string }>();
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [loading, setLoading] = useState(true);
  const receiptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch(`/api/receipts/${receiptId}`)
      .then((r) => r.json())
      .then((d) => setReceipt(d.receipt || null))
      .finally(() => setLoading(false));
  }, [receiptId]);

  async function handleWhatsAppCustomer() {
    if (!receipt) return;
    const customerHalf = document.getElementById('customer-copy-half');
    if (customerHalf) {
      try {
        const canvas = await html2canvas(customerHalf, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', [210, 145]);
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 145);
        const pdfBlob = pdf.output('blob');
        const fileName = `Customer-Copy-${receipt.formattedNumber}.pdf`;
        const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
        if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            files: [pdfFile],
            title: `Receipt ${receipt.formattedNumber}`,
            text: `*${receipt.shop.name}* - Customer Copy (Receipt No: ${receipt.formattedNumber})`,
          });
          return;
        }
        pdf.save(fileName);
      } catch {
        // continue to WhatsApp even if canvas fails
      }
    }
    const phone = receipt.customer.mobile.replace(/\D/g, '');
    const waPhone = phone.length === 10 ? `91${phone}` : phone;
    const itemsText = receipt.items
      .map((i, idx) => `${idx + 1}. ${i.productBrand} ${i.productName} x${i.quantity} = ₹${i.totalAmount.toFixed(2)}`)
      .join('\n');
    const msg = [
      `*${receipt.shop.name.toUpperCase()}*`,
      `_CUSTOMER COPY_`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Address: ${receipt.shop.address}, ${receipt.shop.district}, ${receipt.shop.state} - ${receipt.shop.pinCode}`,
      `Ph: ${receipt.shop.phone}${receipt.shop.gstNumber ? ` | GSTIN: ${receipt.shop.gstNumber}` : ''}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `*Receipt No:* ${receipt.formattedNumber}`,
      `*Date:* ${new Date(receipt.createdAt).toLocaleString('en-IN')}`,
      `*Customer:* ${receipt.customer.fullName} (${receipt.customer.mobile})`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `*ITEMS PURCHASED:*`,
      itemsText,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Subtotal: ₹${receipt.subtotal.toFixed(2)}`,
      receipt.isInterState
        ? `IGST: ₹${receipt.igstAmount.toFixed(2)}`
        : `CGST: ₹${receipt.cgstAmount.toFixed(2)} | SGST: ₹${receipt.sgstAmount.toFixed(2)}`,
      ...(receipt.discount > 0 ? [`Discount: -₹${receipt.discount.toFixed(2)}`] : []),
      `*GRAND TOTAL: ₹${receipt.grandTotal.toFixed(2)}*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Thank you for shopping with us!`,
      `_Powered by BADAM SUDHEER REDDY BILL PRO_`,
    ].join('\n');
    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  }

  async function handleDownloadPdf() {
    if (!receiptRef.current || !receipt) return;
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
    } catch {
      window.print();
    }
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
            <div className="flex gap-2">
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
