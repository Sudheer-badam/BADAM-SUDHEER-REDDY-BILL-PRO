export interface BillItemInput {
  quantity: number;
  unitPrice: number;
  gstPercentage: number;
}

export interface CalculatedItem {
  quantity: number;
  unitPrice: number;
  gstPercentage: number;
  baseAmount: number;
  taxAmount: number;
  totalAmount: number;
}

export interface BillSummary {
  items: CalculatedItem[];
  subtotal: number;
  discount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTax: number;
  grandTotal: number;
}

export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates item-wise and bill-wise GST totals.
 * Avoids double-counting GST when `taxInclusive` is true.
 */
export function calculateBill(
  items: BillItemInput[],
  options: {
    discount?: number;
    isInterState?: boolean;
    taxInclusive?: boolean;
  } = {}
): BillSummary {
  const discount = Math.max(0, options.discount ?? 0);
  const isInterState = Boolean(options.isInterState);
  const taxInclusive = Boolean(options.taxInclusive);

  let subtotal = 0;
  let totalTax = 0;

  const calculatedItems: CalculatedItem[] = items.map((item) => {
    const qty = Math.max(1, Math.floor(item.quantity));
    const price = Math.max(0, item.unitPrice);
    const gstRate = Math.max(0, item.gstPercentage);
    const lineGross = round2(qty * price);

    let baseAmount = 0;
    let taxAmount = 0;
    let totalAmount = 0;

    if (taxInclusive) {
      // Price already includes GST: base = gross / (1 + rate/100)
      baseAmount = round2(lineGross / (1 + gstRate / 100));
      taxAmount = round2(lineGross - baseAmount);
      totalAmount = lineGross;
    } else {
      // Price is exclusive of GST
      baseAmount = lineGross;
      taxAmount = round2((baseAmount * gstRate) / 100);
      totalAmount = round2(baseAmount + taxAmount);
    }

    subtotal = round2(subtotal + baseAmount);
    totalTax = round2(totalTax + taxAmount);

    return {
      quantity: qty,
      unitPrice: price,
      gstPercentage: gstRate,
      baseAmount,
      taxAmount,
      totalAmount,
    };
  });

  const cgstAmount = isInterState ? 0 : round2(totalTax / 2);
  const sgstAmount = isInterState ? 0 : round2(totalTax - cgstAmount);
  const igstAmount = isInterState ? totalTax : 0;

  const rawGrandTotal = round2(subtotal + totalTax - discount);
  const grandTotal = Math.max(0, rawGrandTotal);

  return {
    items: calculatedItems,
    subtotal,
    discount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalTax,
    grandTotal,
  };
}
