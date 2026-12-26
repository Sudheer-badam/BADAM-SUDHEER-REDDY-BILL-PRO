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

const KNOWN_INDIAN_BRANDS = [
  'Samsung',
  'LG',
  'Sony',
  'Philips',
  'Havells',
  'Wipro',
  'Bajaj',
  'Crompton',
  'Tata',
  'Aashirvaad',
  'ITC',
  'Parle',
  'Britannia',
  'Amul',
  'Nestle',
  'Maggi',
  'Hindustan Unilever',
  'Dabur',
  'Patanjali',
  'Himalaya',
  'Cipla',
  'Sun Pharma',
  'Dr. Reddy',
  'Dr Reddy',
  'Mankind',
  'Abbott',
  'GSK',
  'Bayer',
  'Syngenta',
  'Coromandel',
  'IFFCO',
  'UPL',
  'Godrej',
  'Colgate',
  'Dettol',
  'Dove',
  'Nivea',
  'Marico',
  'Parachute',
];

const DATE_PATTERN =
  '(\\\\d{1,2}[\\\\/\\\\-.]\\\\d{1,2}[\\\\/\\\\-.]\\\\d{2,4}|\\\\d{1,2}[\\\\/\\\\-.]\\\\d{2,4}|[A-Za-z]{3,9}[\\\\s,\\\\-\\\\/]*\\\\d{2,4}|\\\\d{4}[\\\\/\\\\-.]\\\\d{1,2})';

export function parseProductLabelText(rawText: string): ScannedProductFields {
  const text = rawText.replace(/\r/g, '\n');
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length >= 2);

  // 1. Price / MRP extraction
  let sellingPrice: number | null = null;
  const mrpMatch = text.match(
    /(?:M\.?\s*R\.?\s*P\.?|MRP|Price|Rs\.?|INR|₹)\s*[:.\-]?\s*(?:Rs\.?|INR|₹)?\s*(\d{1,6}(?:[.,]\d{1,2})?)/i
  );
  if (mrpMatch?.[1]) {
    const parsed = Number(mrpMatch[1].replace(',', ''));
    if (!Number.isNaN(parsed) && parsed > 0 && parsed < 1000000) {
      sellingPrice = parsed;
    }
  }

  // 2. Batch / Lot Code extraction
  let batchCode = '';
  const batchMatch = text.match(
    /(?:Batch\s*(?:No\.?|Code|#)?|B\.?\s*No\.?|Lot\s*(?:No\.?|Code)?|B\.?\s*Code)\s*[:.\-#]?\s*([A-Z0-9][A-Z0-9\-\/]{2,20})/i
  );
  if (batchMatch?.[1]) {
    batchCode = batchMatch[1].trim().toUpperCase();
  }

  // 3. Mfg Date extraction
  let mfgDate = '';
  const mfgRegex = new RegExp(
    `(?:Mfg\\.?\\s*(?:Date|Dt\\.?)?|MFD|Pkd\\.?|PKD|DOM|Packed\\s*on|Date\\s*of\\s*Mfg)\\s*[:.\\-]?\\s*${DATE_PATTERN}`,
    'i'
  );
  const mfgMatch = text.match(mfgRegex);
  if (mfgMatch?.[1]) {
    mfgDate = mfgMatch[1].trim();
  }

  // 4. Exp Date extraction
  let expDate = '';
  const expRegex = new RegExp(
    `(?:Exp\\.?\\s*(?:Date|Dt\\.?)?|EXP|Expiry|Use\\s*Before|Best\\s*Before|BB)\\s*[:.\\-]?\\s*${DATE_PATTERN}`,
    'i'
  );
  const expMatch = text.match(expRegex);
  if (expMatch?.[1]) {
    expDate = expMatch[1].trim();
  }

  // 5. Barcode digits (8-14 digits)
  let barcode = '';
  const barcodeMatch = text.match(/\b(\d{8}|\d{12}|\d{13}|\d{14})\b/);
  if (barcodeMatch?.[1]) {
    barcode = barcodeMatch[1];
  }

  // 6. Company / Brand
  let brand = '';
  const brandLabelMatch = text.match(
    /(?:Company|Brand|Mfg\.?\s*By|Manufactured\s*By|Marketed\s*By|Mktd\.?\s*By)\s*[:.\-]?\s*([A-Za-z0-9 &.,'-]{2,40})/i
  );
  if (brandLabelMatch?.[1]) {
    brand = brandLabelMatch[1].trim().split(/[,\n]/)[0].trim();
  } else {
    const known = KNOWN_INDIAN_BRANDS.find((b) =>
      new RegExp(`\\b${b.replace('.', '\\.')}\\b`, 'i').test(text)
    );
    if (known) {
      brand = known;
    }
  }

  // 7. Product Name / Model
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
        ) && l.length >= 3
    );
    if (!brand && candidateLines.length >= 2) {
      brand = candidateLines[0].slice(0, 40);
      name = candidateLines[1].slice(0, 60);
    } else if (candidateLines.length >= 1) {
      name = candidateLines[0].slice(0, 60);
    }
  }

  return {
    brand,
    name,
    category: 'General',
    sellingPrice,
    batchCode,
    mfgDate,
    expDate,
    barcode,
    description: lines.slice(0, 4).join(' • ').slice(0, 160),
    rawText: rawText.trim(),
  };
}
