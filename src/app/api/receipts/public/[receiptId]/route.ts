import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ receiptId: string }> }
) {
  const { receiptId } = await params;
  if (!receiptId || receiptId === 'preview') {
    return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });
  }

  const receipt = await prisma.receipt.findUnique({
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

  if (!receipt) {
    return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });
  }

  return NextResponse.json({ receipt });
}
