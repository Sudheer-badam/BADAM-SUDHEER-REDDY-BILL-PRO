import React from 'react';
import { prisma } from '@/lib/prisma';
import { VerifyReceiptClient } from '@/components/VerifyReceiptClient';
import type { ReceiptData } from '@/components/A4Receipt';

export const dynamic = 'force-dynamic';

export default async function VerifyReceiptPage({
  params,
}: {
  params: Promise<{ receiptId: string }>;
}) {
  const { receiptId } = await params;

  if (!receiptId || receiptId === 'preview') {
    return <VerifyReceiptClient receipt={null} />;
  }

  const record = await prisma.receipt.findUnique({
    where: { id: receiptId },
    select: {
      id: true,
      formattedNumber: true,
      createdAt: true,
      subtotal: true,
      discount: true,
      cgstAmount: true,
      sgstAmount: true,
      igstAmount: true,
      totalTax: true,
      grandTotal: true,
      isInterState: true,
      taxInclusive: true,
      paymentMethod: true,
      paymentStatus: true,
      paidAmount: true,
      dueAmount: true,
      paymentReference: true,
      shop: {
        select: {
          name: true,
          ownerName: true,
          logoUrl: true,
          address: true,
          village: true,
          mandal: true,
          district: true,
          state: true,
          pinCode: true,
          phone: true,
          gstNumber: true,
          signature: { select: { signatureDataUrl: true } },
        },
      },
      customer: {
        select: {
          fullName: true,
          mobile: true,
          address: true,
          village: true,
          mandal: true,
          district: true,
          state: true,
          pinCode: true,
        },
      },
      items: {
        select: {
          id: true,
          productBrand: true,
          productName: true,
          quantity: true,
          unitPrice: true,
          gstPercentage: true,
          taxAmount: true,
          totalAmount: true,
        },
      },
    },
  });

  const receipt: ReceiptData | null = record
    ? {
        ...record,
        createdAt: record.createdAt.toISOString(),
      }
    : null;

  return <VerifyReceiptClient receipt={receipt} />;
}
