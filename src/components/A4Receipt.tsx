'use client';

import React from 'react';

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
  shop: {
    name: string;
    ownerName: string;
    logoUrl?: string | null;
    address: string;
    state: string;
    district: string;
    pinCode: string;
    phone: string;
    gstNumber?: string | null;
    signature?: { signatureDataUrl: string } | null;
  };
  customer: {
    fullName: string;
    mobile: string;
    address: string;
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

function ReceiptHalf({ receipt, copyLabel }: { receipt: ReceiptData; copyLabel: 'CUSTOMER COPY' | 'SHOP OWNER COPY' }) {
  return (
    <div className="h-[142mm] px-6 py-3 flex flex-col justify-between text-slate-900 bg-white box-border overflow-hidden">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between border-b border-slate-300 pb-2">
          <div className="flex items-center gap-3">
            {receipt.shop.logoUrl && (
              <img src={receipt.shop.logoUrl} alt="Logo" className="w-11 h-11 object-contain rounded" />
            )}
            <div>
              <h2 className="text-base font-bold uppercase tracking-tight leading-tight">{receipt.shop.name}</h2>
              <p className="text-[11px] text-slate-600">Prop: {receipt.shop.ownerName}</p>
              <p className="text-[10px] text-slate-600">
                {receipt.shop.address}, {receipt.shop.district}, {receipt.shop.state} - {receipt.shop.pinCode}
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
            <div className="text-xs font-bold">Receipt #{receipt.formattedNumber}</div>
            <div className="text-[10px] text-slate-600">
              {new Date(receipt.createdAt).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="mt-2 bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-[11px] flex justify-between gap-4">
          <div>
            <span className="font-semibold">Customer:</span> {receipt.customer.fullName} ({receipt.customer.mobile})
          </div>
          <div className="text-right truncate max-w-[55%]">
            <span className="font-semibold">Addr:</span> {receipt.customer.address}, {receipt.customer.district}, {receipt.customer.state} - {receipt.customer.pinCode}
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mt-2 text-[11px] border-collapse">
          <thead>
            <tr className="border-y border-slate-400 bg-slate-100 text-left">
              <th className="py-1 px-1.5">#</th>
              <th className="py-1 px-1.5">Product Description</th>
              <th className="py-1 px-1.5 text-right">Qty</th>
              <th className="py-1 px-1.5 text-right">Rate</th>
              <th className="py-1 px-1.5 text-right">GST</th>
              <th className="py-1 px-1.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {receipt.items.map((item, idx) => (
              <tr key={item.id || idx}>
                <td className="py-1 px-1.5">{idx + 1}</td>
                <td className="py-1 px-1.5 font-medium">
                  {item.productBrand} {item.productName}
                </td>
                <td className="py-1 px-1.5 text-right">{item.quantity}</td>
                <td className="py-1 px-1.5 text-right">₹{item.unitPrice.toFixed(2)}</td>
                <td className="py-1 px-1.5 text-right">
                  {item.gstPercentage}% (₹{item.taxAmount.toFixed(2)})
                </td>
                <td className="py-1 px-1.5 text-right font-semibold">₹{item.totalAmount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals & Signature */}
      <div className="border-t border-slate-300 pt-2 flex items-end justify-between gap-4">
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

        <div className="w-56 text-[11px] space-y-0.5">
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
        </div>
      </div>
    </div>
  );
}

export function A4Receipt({ receipt, containerRef }: { receipt: ReceiptData; containerRef?: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div
      ref={containerRef}
      className="w-[210mm] min-h-[297mm] mx-auto bg-white shadow-lg print:shadow-none print:m-0"
    >
      <ReceiptHalf receipt={receipt} copyLabel="CUSTOMER COPY" />
      <div className="border-t-2 border-dashed border-slate-400 my-1 relative print:border-slate-600">
        <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-white px-2 text-[9px] text-slate-500 uppercase tracking-widest">
          Cut Here
        </span>
      </div>
      <ReceiptHalf receipt={receipt} copyLabel="SHOP OWNER COPY" />
    </div>
  );
}
