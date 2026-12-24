import jsPDF from 'jspdf';
import type { ReceiptData } from '@/components/A4Receipt';

function safeAddImage(
  pdf: jsPDF,
  dataUrl: string | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return;
  try {
    const format = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
    pdf.addImage(dataUrl, format, x, y, w, h);
  } catch {
    // ignore unsupported image format
  }
}

function drawReceiptHalf(pdf: jsPDF, receipt: ReceiptData, copyLabel: string, startY: number, boxHeight: number) {
  const marginX = 10;
  const width = 190;

  // Outer double border frame
  pdf.setDrawColor(15, 23, 42);
  pdf.setLineWidth(0.6);
  pdf.rect(marginX, startY, width, boxHeight);
  pdf.setDrawColor(148, 163, 184);
  pdf.setLineWidth(0.2);
  pdf.rect(marginX + 1.2, startY + 1.2, width - 2.4, boxHeight - 2.4);

  let y = startY + 6;

  // Shop Logo
  if (receipt.shop.logoUrl) {
    safeAddImage(pdf, receipt.shop.logoUrl, marginX + 4, y - 2, 12, 12);
  }
  const textX = receipt.shop.logoUrl ? marginX + 19 : marginX + 4;

  // Shop Name + Prop
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(15, 23, 42);
  pdf.text(receipt.shop.name.toUpperCase(), textX, y + 2);

  pdf.setFontSize(8);
  pdf.setTextColor(5, 150, 105);
  pdf.text(`PROP: ${receipt.shop.ownerName.toUpperCase()}`, textX, y + 6.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(71, 85, 105);
  const shopAddr = [
    receipt.shop.address,
    receipt.shop.village,
    receipt.shop.mandal,
    receipt.shop.district,
    receipt.shop.state,
  ]
    .filter(Boolean)
    .join(', ');
  pdf.text(`${shopAddr} - ${receipt.shop.pinCode}`, textX, y + 10.5, { maxWidth: 112 });
  pdf.text(
    `Ph: ${receipt.shop.phone}${receipt.shop.gstNumber ? ` | GSTIN: ${receipt.shop.gstNumber}` : ''}`,
    textX,
    y + 15
  );

  // Right header: Copy Label + Receipt No + Date
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setDrawColor(15, 23, 42);
  pdf.rect(marginX + width - 46, y - 2, 42, 6);
  pdf.setTextColor(15, 23, 42);
  pdf.text(copyLabel, marginX + width - 25, y + 2.2, { align: 'center' });

  pdf.setFontSize(9);
  pdf.text(`Receipt No: ${receipt.formattedNumber}`, marginX + width - 4, y + 9, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(71, 85, 105);
  pdf.text(new Date(receipt.createdAt).toLocaleString('en-IN'), marginX + width - 4, y + 13.5, {
    align: 'right',
  });

  y += 18;
  pdf.setDrawColor(203, 213, 225);
  pdf.line(marginX + 3, y, marginX + width - 3, y);
  y += 4;

  // Customer Box
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.rect(marginX + 3, y - 2.5, width - 6, 13, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text(`CUSTOMER: ${receipt.customer.fullName.toUpperCase()}`, marginX + 5, y + 1.5);
  pdf.text(`Phone: ${receipt.customer.mobile}`, marginX + width - 5, y + 1.5, { align: 'right' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(51, 65, 85);
  const custAddr = [
    receipt.customer.address,
    receipt.customer.village,
    receipt.customer.mandal,
    receipt.customer.district,
    receipt.customer.state,
  ]
    .filter(Boolean)
    .join(', ');
  pdf.text(`Address: ${custAddr} - ${receipt.customer.pinCode}`, marginX + 5, y + 7, { maxWidth: 128 });
  pdf.setFont('helvetica', 'bold');
  pdf.text(
    `Payment Mode: ${(receipt.paymentMethod || 'CASH').replace(/_/g, ' ')}`,
    marginX + width - 5,
    y + 7,
    { align: 'right' }
  );

  y += 14;

  // Items Table Header
  pdf.setFillColor(241, 245, 249);
  pdf.setDrawColor(148, 163, 184);
  pdf.rect(marginX + 3, y, width - 6, 6.5, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text('#', marginX + 5, y + 4.3);
  pdf.text('Product Description', marginX + 13, y + 4.3);
  pdf.text('Qty', marginX + 114, y + 4.3, { align: 'right' });
  pdf.text('Rate', marginX + 136, y + 4.3, { align: 'right' });
  pdf.text('GST', marginX + 162, y + 4.3, { align: 'right' });
  pdf.text('Total', marginX + width - 5, y + 4.3, { align: 'right' });
  y += 6.5;

  // Items Rows
  pdf.setFont('helvetica', 'normal');
  const maxItems = Math.min(receipt.items.length, 8);
  for (let i = 0; i < maxItems; i++) {
    const item = receipt.items[i];
    pdf.setDrawColor(226, 232, 240);
    pdf.rect(marginX + 3, y, width - 6, 6);
    pdf.setTextColor(15, 23, 42);
    pdf.text(String(i + 1), marginX + 5, y + 4.2);
    pdf.text(`${item.productBrand} ${item.productName}`.slice(0, 48), marginX + 13, y + 4.2);
    pdf.text(String(item.quantity), marginX + 114, y + 4.2, { align: 'right' });
    pdf.text(`Rs.${item.unitPrice.toFixed(2)}`, marginX + 136, y + 4.2, { align: 'right' });
    pdf.text(`${item.gstPercentage}% (Rs.${item.taxAmount.toFixed(2)})`, marginX + 162, y + 4.2, {
      align: 'right',
    });
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Rs.${item.totalAmount.toFixed(2)}`, marginX + width - 5, y + 4.2, { align: 'right' });
    pdf.setFont('helvetica', 'normal');
    y += 6;
  }

  // Footer area pinned to bottom of half
  const footerY = startY + boxHeight - 28;
  pdf.setDrawColor(203, 213, 225);
  pdf.line(marginX + 3, footerY, marginX + width - 3, footerY);

  // Digital Signature
  if (receipt.shop.signature?.signatureDataUrl) {
    safeAddImage(pdf, receipt.shop.signature.signatureDataUrl, marginX + 8, footerY + 2, 28, 12);
  }
  pdf.setDrawColor(100, 116, 139);
  pdf.line(marginX + 6, footerY + 17, marginX + 42, footerY + 17);
  pdf.setFontSize(7);
  pdf.setTextColor(51, 65, 85);
  pdf.text('Authorized Signature', marginX + 24, footerY + 21, { align: 'center' });

  // Circular Payment Stamp
  const status = (receipt.paymentStatus || 'PAID').toUpperCase();
  const method = (receipt.paymentMethod || 'CASH').replace(/_/g, ' ').toUpperCase();
  if (status === 'PENDING') pdf.setDrawColor(225, 29, 72);
  else if (status === 'PARTIAL') pdf.setDrawColor(217, 119, 6);
  else pdf.setDrawColor(5, 150, 105);

  const stampCx = marginX + 92;
  const stampCy = footerY + 13;
  pdf.setLineWidth(0.6);
  pdf.circle(stampCx, stampCy, 10.5);
  pdf.setLineWidth(0.2);
  pdf.circle(stampCx, stampCy, 9.2);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(6.5);
  if (status === 'PENDING') pdf.setTextColor(225, 29, 72);
  else if (status === 'PARTIAL') pdf.setTextColor(217, 119, 6);
  else pdf.setTextColor(5, 150, 105);
  pdf.text(status, stampCx, stampCy - 0.5, { align: 'center' });
  pdf.setFontSize(4.5);
  pdf.text(`BY ${method}`, stampCx, stampCy + 3, { align: 'center' });

  // Totals Column
  const totLeft = marginX + width - 64;
  const totRight = marginX + width - 4;
  let ty = footerY + 5;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(71, 85, 105);
  pdf.text('Subtotal:', totLeft, ty);
  pdf.text(`Rs.${receipt.subtotal.toFixed(2)}`, totRight, ty, { align: 'right' });
  ty += 4;

  if (receipt.isInterState) {
    pdf.text('IGST:', totLeft, ty);
    pdf.text(`Rs.${receipt.igstAmount.toFixed(2)}`, totRight, ty, { align: 'right' });
    ty += 4;
  } else {
    pdf.text('CGST:', totLeft, ty);
    pdf.text(`Rs.${receipt.cgstAmount.toFixed(2)}`, totRight, ty, { align: 'right' });
    ty += 4;
    pdf.text('SGST:', totLeft, ty);
    pdf.text(`Rs.${receipt.sgstAmount.toFixed(2)}`, totRight, ty, { align: 'right' });
    ty += 4;
  }

  if (receipt.discount > 0) {
    pdf.setTextColor(190, 18, 60);
    pdf.text('Discount:', totLeft, ty);
    pdf.text(`-Rs.${receipt.discount.toFixed(2)}`, totRight, ty, { align: 'right' });
    ty += 4;
  }

  pdf.setDrawColor(148, 163, 184);
  pdf.line(totLeft, ty - 2, totRight, ty - 2);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text('Grand Total:', totLeft, ty + 2);
  pdf.text(`Rs.${receipt.grandTotal.toFixed(2)}`, totRight, ty + 2, { align: 'right' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(51, 65, 85);
  pdf.text(
    `Payment: ${method} (${status}) | Paid: Rs.${(receipt.paidAmount ?? receipt.grandTotal).toFixed(2)}`,
    totRight,
    ty + 6.5,
    { align: 'right' }
  );
}

export function downloadVerifiedCustomerPdf(receipt: ReceiptData) {
  const pdf = new jsPDF('p', 'mm', 'a4');
  drawReceiptHalf(pdf, receipt, 'CUSTOMER COPY (VERIFIED)', 12, 138);

  // Verification Proof Footer
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(5, 150, 105);
  pdf.text('VERIFIED DIGITAL RECEIPT PROOF', 14, 158);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(71, 85, 105);
  pdf.text(`Verification ID: ${receipt.id}`, 196, 158, { align: 'right' });
  pdf.setFontSize(7.5);
  pdf.text('© 2027 Badam Sudheer Reddy Bill Pro. All rights reserved.', 105, 166, { align: 'center' });

  pdf.save(`Verified-Receipt-${receipt.formattedNumber}.pdf`);
}

export function downloadA4TwoCopyVectorPdf(receipt: ReceiptData) {
  const pdf = new jsPDF('p', 'mm', 'a4');
  drawReceiptHalf(pdf, receipt, 'CUSTOMER COPY', 6, 136);

  // Cut line
  pdf.setDrawColor(148, 163, 184);
  pdf.setLineWidth(0.3);
  pdf.line(10, 148, 200, 148);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(100, 116, 139);
  pdf.text('CUT HERE', 105, 147, { align: 'center' });

  drawReceiptHalf(pdf, receipt, 'SHOP OWNER COPY', 153, 136);
  pdf.save(`Receipt-${receipt.formattedNumber}.pdf`);
}
