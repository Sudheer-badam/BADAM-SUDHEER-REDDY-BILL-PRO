'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ReceiptStamp } from '@/components/ReceiptStamp';
import { FestivalSvgEmblem } from '@/components/FestivalLogo';
import { getFestivalForDate } from '@/lib/hindu-festivals';

export interface ReceiptData {
  id: string;
  formattedNumber: string;
  createdAt: string;
  subtotal: number;
  discount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTax: number;
  grandTotal: number;
  isInterState: boolean;
  taxInclusive: boolean;
  paymentMethod?: string;
  paymentStatus?: string;
  paidAmount?: number;
  dueAmount?: number;
  paymentReference?: string | null;
  shop: {
    name: string;
    ownerName: string;
    logoUrl?: string | null;
    address: string;
    state: string;
    district: string;
    mandal?: string | null;
    village?: string | null;
    pinCode: string;
    phone: string;
    gstNumber?: string | null;
    signature?: { signatureDataUrl: string } | null;
  };
  customer: {
    fullName: string;
    mobile: string;
    address: string;
    village?: string | null;
    mandal?: string | null;
    district: string;
    state: string;
    pinCode: string;
  };
  items: Array<{
    id: string;
    productBrand: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    gstPercentage: number;
    taxAmount: number;
    totalAmount: number;
  }>;
}

function ReceiptHalf({
  receipt,
  copyLabel,
  id,
  qrDataUrl,
}: {
  receipt: ReceiptData;
  copyLabel: 'CUSTOMER COPY' | 'SHOP OWNER COPY';
  id?: string;
  qrDataUrl: string;
}) {
  const festival = getFestivalForDate(
    receipt.id === 'preview' ? new Date() : new Date(receipt.createdAt)
  );

  return (
    <div id={id} className="relative h-[140mm] px-6 py-2.5 flex flex-col justify-between text-slate-900 bg-white border-2 border-slate-800 outline outline-1 outline-slate-400 -outline-offset-4 rounded box-border overflow-hidden break-inside-avoid">
      {/* Subtle Company Watermark + Brand Logo */}
      <div className="pointer-events-none select-none absolute inset-0 flex flex-col items-center justify-center opacity-[0.22] -rotate-12 z-0">
        {receipt.shop.logoUrl && (
          <img src={receipt.shop.logoUrl} alt="" className="w-24 h-24 object-contain mb-1" />
        )}
        <div className="text-xl font-extrabold tracking-widest uppercase text-slate-900 text-center">
          BADAM SUDHEER REDDY BILL PRO
        </div>
        <div className="text-xs font-bold tracking-wider uppercase text-slate-700">
          {receipt.shop.name}
        </div>
      </div>

      {/* Top Header */}
      <div className="relative z-10">
        <div className="flex items-start justify-between border-b border-slate-300 pb-2">
          <div className="flex items-center gap-3">
            {receipt.shop.logoUrl && (
              <img src={receipt.shop.logoUrl} alt="Logo" className="w-11 h-11 object-contain rounded" />
            )}
            <div>
              <h2 className="text-base font-bold uppercase tracking-tight leading-tight">{receipt.shop.name}</h2>
              <div className="inline-flex items-center gap-1.5 my-0.5 px-2.5 py-0.5 rounded-full bg-slate-900 text-white border border-slate-800 text-[10px] font-bold tracking-wide uppercase">
                <span className="text-emerald-300">Prop:</span>
                <span>{receipt.shop.ownerName}</span>
              </div>
              <p className="text-[10px] text-slate-600">
                {[receipt.shop.address, receipt.shop.village, receipt.shop.mandal, receipt.shop.district, receipt.shop.state]
                  .filter(Boolean)
                  .join(', ')}{' '}
                - {receipt.shop.pinCode}
              </p>
              <p className="text-[10px] text-slate-600">
                Ph: {receipt.shop.phone}
                {receipt.shop.gstNumber ? ` | GSTIN: ${receipt.shop.gstNumber}` : ''}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="inline-block px-2 py-0.5 text-[10px] font-bold border border-slate-800 rounded uppercase tracking-wider mb-1">
              {copyLabel}
            </span>
            <div className="text-xs font-bold">Receipt No: {receipt.formattedNumber}</div>
            <div className="text-[10px] text-slate-600">
              {new Date(receipt.createdAt).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="mt-2 bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-[11px] space-y-1">
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-slate-900 text-[11px] font-bold tracking-wide uppercase">
              <span className="text-emerald-700">Customer:</span>
              <span>{receipt.customer.fullName}</span>
            </div>
            <div className="text-right shrink-0">
              <span className="font-semibold">Phone:</span> {receipt.customer.mobile}
            </div>
          </div>
          <div className="flex items-start justify-between gap-4 text-[10px] text-slate-700">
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
            <div className="text-right shrink-0 font-medium text-slate-800">
              <span className="font-semibold">Payment Mode:</span>{' '}
              {(receipt.paymentMethod || 'CASH').replace(/_/g, ' ')}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mt-2 text-[11px] border-collapse border border-slate-300">
          <thead>
            <tr className="border-y border-slate-400 bg-slate-100 text-left">
              <th className="py-1 px-1.5 border-r border-slate-300">#</th>
              <th className="py-1 px-1.5 border-r border-slate-300">Product Description</th>
              <th className="py-1 px-1.5 text-right border-r border-slate-300">Qty</th>
              <th className="py-1 px-1.5 text-right border-r border-slate-300">Rate</th>
              <th className="py-1 px-1.5 text-right border-r border-slate-300">GST</th>
              <th className="py-1 px-1.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {receipt.items.map((item, idx) => (
              <tr key={item.id || idx}>
                <td className="py-1 px-1.5 border-r border-slate-200">{idx + 1}</td>
                <td className="py-1 px-1.5 font-medium border-r border-slate-200">
                  {item.productBrand} {item.productName}
                </td>
                <td className="py-1 px-1.5 text-right border-r border-slate-200">{item.quantity}</td>
                <td className="py-1 px-1.5 text-right border-r border-slate-200">₹{item.unitPrice.toFixed(2)}</td>
                <td className="py-1 px-1.5 text-right border-r border-slate-200">
                  {item.gstPercentage}% (₹{item.taxAmount.toFixed(2)})
                </td>
                <td className="py-1 px-1.5 text-right font-semibold">₹{item.totalAmount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals, QR Code & Signature */}
      <div className="relative z-10 border-t border-slate-300 pt-2 flex items-end justify-between gap-4">
        <div className="flex items-end gap-4">
          {qrDataUrl && (
            <div className="text-center shrink-0">
              <img
                src={qrDataUrl}
                alt="Receipt QR"
                className="w-20 h-20 border-2 border-slate-800 rounded-md p-0.5 bg-white mx-auto"
              />
              <div className="text-[9px] text-slate-700 font-bold mt-0.5 uppercase tracking-wide">
                Scan to Verify
              </div>
            </div>
          )}
          <div className="text-center">
            {receipt.shop.signature?.signatureDataUrl ? (
              <img
                src={receipt.shop.signature.signatureDataUrl}
                alt="Signature"
                className="h-10 object-contain mx-auto"
              />
            ) : (
              <div className="h-10" />
            )}
            <div className="text-[10px] border-t border-slate-400 pt-0.5 px-3 font-medium">
              Authorized Signature
            </div>
          </div>
          {festival && (
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg border border-amber-300 bg-amber-50/70">
              <FestivalSvgEmblem motif={festival.motif} size={22} className="shrink-0" />
              <div className="text-[9px] leading-tight text-amber-950 font-semibold max-w-[95px]">
                {festival.greeting}
              </div>
            </div>
          )}
        </div>

        <div className="relative w-56 text-[11px]">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-65 z-0">
            <ReceiptStamp
              shopName={receipt.shop.name}
              paymentStatus={receipt.paymentStatus}
              paymentMethod={receipt.paymentMethod}
            />
          </div>
          <div className="relative z-10 leading-tight">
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
          <div className="flex justify-between font-bold text-sm border-t border-slate-400 pt-1">
            <span>Grand Total:</span>
            <span>₹{receipt.grandTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[10px] pt-0.5 text-slate-700">
            <span>
              Payment: <span className="font-semibold">{receipt.paymentMethod || 'CASH'}</span> (
              <span className="font-bold">{receipt.paymentStatus || 'PAID'}</span>)
            </span>
            <span>
              Paid: ₹{(receipt.paidAmount ?? receipt.grandTotal).toFixed(2)}
              {(receipt.dueAmount ?? 0) > 0 ? ` | Due: ₹${receipt.dueAmount!.toFixed(2)}` : ''}
            </span>
          </div>
          {receipt.paymentReference && (
            <div className="text-[9px] text-slate-500 text-right">
              Ref: {receipt.paymentReference}
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function A4Receipt({ receipt, containerRef }: { receipt: ReceiptData; containerRef?: React.RefObject<HTMLDivElement | null> }) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    const qrPayload =
      receipt.id !== 'preview'
        ? `https://badamsudheerreddy-billpro.vercel.app/verify/${receipt.id}`
        : `BILL PRO | Receipt: ${receipt.formattedNumber} | Total: INR ${receipt.grandTotal.toFixed(2)}`;

    QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#ffffff' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [receipt]);

  const festival = getFestivalForDate(
    receipt.id === 'preview' ? new Date() : new Date(receipt.createdAt)
  );

  return (
    <div
      ref={containerRef}
      className="w-[210mm] h-[296mm] max-h-[296mm] overflow-hidden mx-auto bg-white shadow-lg print:shadow-none print:m-0 flex flex-col justify-between"
    >
      <ReceiptHalf id="customer-copy-half" receipt={receipt} copyLabel="CUSTOMER COPY" qrDataUrl={qrDataUrl} />
      <div className="border-t-2 border-dashed border-slate-400 my-1 relative print:border-slate-600">
        <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-white px-2 text-[9px] text-slate-500 uppercase tracking-widest">
          Cut Here
        </span>
      </div>
      <ReceiptHalf receipt={receipt} copyLabel="SHOP OWNER COPY" qrDataUrl={qrDataUrl} />
    </div>
  );
}
