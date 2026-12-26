export interface ScannedProductFields {
  brand: string;
  name: string;
  category: string;
  sellingPrice: number | null;
  batchCode: string;
  mfgDate: string;
  expDate: string;
  barcode: string;
  description: string;
  rawText?: string;
}

const KNOWN_INDIAN_BRANDS: Array<{ name: string; category: string }> = [
  { name: 'Pears', category: 'Personal Care' },
  { name: 'Hindustan Unilever', category: 'Personal Care' },
  { name: 'Unilever', category: 'Personal Care' },
  { name: 'Dove', category: 'Personal Care' },
  { name: 'Lux', category: 'Personal Care' },
  { name: 'Lifebuoy', category: 'Personal Care' },
  { name: 'Santoor', category: 'Personal Care' },
  { name: 'Cinthol', category: 'Personal Care' },
  { name: 'Liril', category: 'Personal Care' },
  { name: 'Medimix', category: 'Personal Care' },
  { name: 'Mysore Sandal', category: 'Personal Care' },
  { name: 'Hamam', category: 'Personal Care' },
  { name: 'Rexona', category: 'Personal Care' },
  { name: 'Nivea', category: 'Personal Care' },
  { name: 'Garnier', category: 'Personal Care' },
  { name: 'Ponds', category: 'Personal Care' },
  { name: "Pond's", category: 'Personal Care' },
  { name: 'Vaseline', category: 'Personal Care' },
  { name: 'Lakme', category: 'Personal Care' },
  { name: 'Head & Shoulders', category: 'Personal Care' },
  { name: 'Pantene', category: 'Personal Care' },
  { name: 'Sunsilk', category: 'Personal Care' },
  { name: 'Clinic Plus', category: 'Personal Care' },
  { name: 'Tresemme', category: 'Personal Care' },
  { name: 'Parachute', category: 'Personal Care' },
  { name: 'Marico', category: 'Personal Care' },
  { name: 'Dettol', category: 'Personal Care' },
  { name: 'Colgate', category: 'Personal Care' },
  { name: 'Pepsodent', category: 'Personal Care' },
  { name: 'Sensodyne', category: 'Personal Care' },
  { name: 'Close Up', category: 'Personal Care' },
  { name: 'Fogg', category: 'Personal Care' },
  { name: 'Boroline', category: 'Personal Care' },
  { name: 'Boroplus', category: 'Personal Care' },
  { name: 'Dabur', category: 'Personal Care' },
  { name: 'Patanjali', category: 'Groceries' },
  { name: 'Himalaya', category: 'Personal Care' },
  { name: 'Cipla', category: 'Medicines' },
  { name: 'Sun Pharma', category: 'Medicines' },
  { name: 'Dr. Reddy', category: 'Medicines' },
  { name: 'Dr Reddy', category: 'Medicines' },
  { name: 'Mankind', category: 'Medicines' },
  { name: 'Abbott', category: 'Medicines' },
  { name: 'GSK', category: 'Medicines' },
  { name: 'Vicks', category: 'Medicines' },
  { name: 'Zandu', category: 'Medicines' },
  { name: 'Moov', category: 'Medicines' },
  { name: 'Volini', category: 'Medicines' },
  { name: 'Amrutanjan', category: 'Medicines' },
  { name: 'Crocin', category: 'Medicines' },
  { name: 'Dolo', category: 'Medicines' },
  { name: 'ENO', category: 'Medicines' },
  { name: 'Bayer', category: 'Fertilizers' },
  { name: 'Syngenta', category: 'Fertilizers' },
  { name: 'Coromandel', category: 'Fertilizers' },
  { name: 'IFFCO', category: 'Fertilizers' },
  { name: 'UPL', category: 'Fertilizers' },
  { name: 'Godrej', category: 'Household' },
  { name: 'Surf Excel', category: 'Household' },
  { name: 'Ariel', category: 'Household' },
  { name: 'Tide', category: 'Household' },
  { name: 'Rin', category: 'Household' },
  { name: 'Vim', category: 'Household' },
  { name: 'Harpic', category: 'Household' },
  { name: 'Lizol', category: 'Household' },
  { name: 'Colin', category: 'Household' },
  { name: 'Good Knight', category: 'Household' },
  { name: 'Mortein', category: 'Household' },
  { name: 'Samsung', category: 'Electronics' },
  { name: 'LG', category: 'Electronics' },
  { name: 'Sony', category: 'Electronics' },
  { name: 'Philips', category: 'Electronics' },
  { name: 'Havells', category: 'Electronics' },
  { name: 'Wipro', category: 'Electronics' },
  { name: 'Bajaj', category: 'Electronics' },
  { name: 'Crompton', category: 'Electronics' },
  { name: 'Tata', category: 'Groceries' },
  { name: 'Aashirvaad', category: 'Groceries' },
  { name: 'ITC', category: 'Groceries' },
  { name: 'Parle', category: 'Snacks' },
  { name: 'Britannia', category: 'Snacks' },
  { name: 'Sunfeast', category: 'Snacks' },
  { name: 'Oreo', category: 'Snacks' },
  { name: 'Cadbury', category: 'Snacks' },
  { name: 'Haldiram', category: 'Snacks' },
  { name: 'Kurkure', category: 'Snacks' },
  { name: 'Amul', category: 'Groceries' },
  { name: 'Nestle', category: 'Groceries' },
  { name: 'Maggi', category: 'Groceries' },
  { name: 'Fortune', category: 'Groceries' },
  { name: 'Saffola', category: 'Groceries' },
  { name: 'Kissan', category: 'Groceries' },
  { name: 'Horlicks', category: 'Beverages' },
  { name: 'Bournvita', category: 'Beverages' },
  { name: 'Nescafe', category: 'Beverages' },
  { name: 'Bru', category: 'Beverages' },
  { name: 'Red Label', category: 'Beverages' },
  { name: 'Bisleri', category: 'Beverages' },
  { name: 'Coca-Cola', category: 'Beverages' },
  { name: 'Pepsi', category: 'Beverages' },
  { name: 'Maaza', category: 'Beverages' },
  { name: 'Frooti', category: 'Beverages' },
];

// Single-escaped regex source fragment for new RegExp(...)
const DATE_FRAGMENT =
  '(\\d{1,2}[\\/\\-.]\\d{1,2}[\\/\\-.]\\d{2,4}|\\d{1,2}[\\/\\-.]\\d{2,4}|[A-Za-z]{3,9}[\\s,\\-\\/]*\\d{2,4}|\\d{4}[\\/\\-.]\\d{1,2})';

function inferCategoryFromText(text: string, matchedBrandCategory?: string): string {
  if (matchedBrandCategory) return matchedBrandCategory;
  const lower = text.toLowerCase();
  if (/body\s*wash|shower\s*gel|soap|shampoo|lotion|cream|face\s*wash|oil|cosmetic|skin|glycerin/.test(lower)) {
    return 'Personal Care';
  }
  if (/tablet|capsule|syrup|mg\b|pharma|rx\b|ointment|drops/.test(lower)) {
    return 'Medicines';
  }
  if (/fertilizer|npk|pesticide|insecticide|herbicide|seed/.test(lower)) {
    return 'Fertilizers';
  }
  if (/detergent|cleaner|dishwash|liquid\s*wash|toilet/.test(lower)) {
    return 'Household';
  }
  if (/watt|volt|amp|led\b|charger|cable|appliance/.test(lower)) {
    return 'Electronics';
  }
  if (/tea|coffee|drink|juice|water|cola/.test(lower)) {
    return 'Beverages';
  }
  if (/biscuit|chips|namkeen|chocolate|wafer|snack/.test(lower)) {
    return 'Snacks';
  }
  return 'General';
}

export function parseProductLabelText(rawText: string): ScannedProductFields {
  const text = rawText.replace(/\r/g, '\n');
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length >= 2);

  // 1. Price / MRP extraction
  let sellingPrice: number | null = null;
  const mrpMatch =
    text.match(
      /(?:M\.?\s*R\.?\s*P\.?|MRP|MAX\.?\s*RETAIL\s*PRICE|Price)\s*[:.\-]?\s*(?:\([^)]+\))?\s*(?:Rs\.?|INR|₹|Re\.?)?\s*(\d{1,6}(?:[.,]\d{1,2})?)/i
    ) || text.match(/(?:₹|Rs\.?|INR)\s*(\d{1,6}(?:[.,]\d{1,2})?)/i);
  if (mrpMatch?.[1]) {
    const parsed = Number(mrpMatch[1].replace(',', ''));
    if (!Number.isNaN(parsed) && parsed > 0 && parsed < 1000000) {
      sellingPrice = parsed;
    }
  }

  // 2. Batch / Lot Code extraction
  let batchCode = '';
  const batchMatch = text.match(
    /(?:Batch\s*(?:No\.?|Code|#)?|B\.?\s*No\.?|Lot\s*(?:No\.?|Code)?|B\.?\s*Code)\s*[:.\-#]?\s*([A-Z0-9][A-Z0-9\-\/]{1,20})/i
  );
  if (batchMatch?.[1]) {
    batchCode = batchMatch[1].trim().toUpperCase();
  }

  // 3. Mfg Date extraction
  let mfgDate = '';
  const mfgRegex = new RegExp(
    `(?:Mfg\\.?\\s*(?:Date|Dt\\.?)?|MFD|Pkd\\.?|PKD|DOM|Packed\\s*on|Date\\s*of\\s*Mfg|Mfd\\.?)\\s*[:.\\-]?\\s*${DATE_FRAGMENT}`,
    'i'
  );
  const mfgMatch = text.match(mfgRegex);
  if (mfgMatch?.[1]) {
    mfgDate = mfgMatch[1].trim();
  }

  // 4. Exp Date / Use Before extraction
  let expDate = '';
  const expRegex = new RegExp(
    `(?:Exp\\.?\\s*(?:Date|Dt\\.?)?|EXP|Expiry|Use\\s*Before|Best\\s*Before|BB)\\s*[:.\\-]?\\s*${DATE_FRAGMENT}`,
    'i'
  );
  const expMatch = text.match(expRegex);
  if (expMatch?.[1]) {
    expDate = expMatch[1].trim();
  } else {
    const monthsMatch = text.match(/(?:Best\s*Before|Use\s*Before)\s*(\d+\s*Months?\s*(?:from\s*(?:mfg|pkd|manufacture|packaging))?)/i);
    if (monthsMatch?.[1]) {
      expDate = monthsMatch[1].trim();
    }
  }

  // 5. Barcode digits (8-14 digits)
  let barcode = '';
  const barcodeMatch = text.match(/\b(\d{8}|\d{12}|\d{13}|\d{14})\b/);
  if (barcodeMatch?.[1]) {
    barcode = barcodeMatch[1];
  }

  // 6. Company / Brand
  let brand = '';
  let matchedBrandCategory: string | undefined;
  const known = KNOWN_INDIAN_BRANDS.find((b) =>
    new RegExp(`\\b${b.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)
  );
  if (known) {
    brand = known.name;
    matchedBrandCategory = known.category;
  } else {
    const brandLabelMatch = text.match(
      /(?:Company|Brand|Mfg\.?\s*By|Manufactured\s*By|Marketed\s*By|Mktd\.?\s*By)\s*[:.\-]?\s*([A-Za-z0-9 &.,'-]{2,40})/i
    );
    if (brandLabelMatch?.[1]) {
      brand = brandLabelMatch[1].trim().split(/[,\n]/)[0].trim();
    }
  }

  // 7. Product Name / Model & Quantity
  let name = '';
  const modelMatch = text.match(
    /(?:Product\s*Name|Item\s*Name|Model\s*(?:No\.?|Name)?|Product)\s*[:.\-]?\s*([^\n]{3,60})/i
  );
  if (modelMatch?.[1]) {
    name = modelMatch[1].trim();
  } else {
    const candidateLines = lines.filter(
      (l) =>
        !/^(?:M\.?R\.?P|MRP|Batch|B\.?\s*No|Lot|Mfg|MFD|Exp|EXP|Pkd|PKD|Rs\.?|INR|₹|\d+$)/i.test(
          l
        ) &&
        l.length >= 3 &&
        !/[|{}~]/.test(l)
    );
    if (!brand && candidateLines.length >= 2) {
      brand = candidateLines[0].slice(0, 40);
      name = candidateLines[1].slice(0, 60);
    } else if (candidateLines.length >= 1) {
      const nonBrandLine = candidateLines.find(
        (l) => l.toLowerCase() !== brand.toLowerCase()
      );
      name = (nonBrandLine || candidateLines[0]).slice(0, 60);
    }
  }

  // Append net volume / weight if spotted in text and missing from name
  const sizeMatch = text.match(/\b(\d+(?:\.\d+)?\s*(?:ml|l|g|kg|gm|pcs|tabs|tablets|capsules))\b/i);
  if (name && sizeMatch?.[1] && !name.toLowerCase().includes(sizeMatch[1].toLowerCase())) {
    name = `${name} (${sizeMatch[1].trim()})`;
  }

  const category = inferCategoryFromText(text, matchedBrandCategory);

  return {
    brand,
    name,
    category,
    sellingPrice,
    batchCode,
    mfgDate,
    expDate,
    barcode,
    description: lines.slice(0, 4).join(' • ').slice(0, 160),
    rawText: rawText.trim(),
  };
}
