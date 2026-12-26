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

const KNOWN_INDIAN_BRANDS: Array<{ name: string; aliases?: string[]; category: string }> = [
  { name: 'Pears', category: 'Personal Care' },
  { name: 'Hindustan Unilever', aliases: ['HUL'], category: 'Personal Care' },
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
  { name: 'Ponds', aliases: ["Pond's"], category: 'Personal Care' },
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
  { name: 'Savlon', category: 'Personal Care' },
  { name: 'Colgate', category: 'Personal Care' },
  { name: 'Pepsodent', category: 'Personal Care' },
  { name: 'Sensodyne', category: 'Personal Care' },
  { name: 'Close Up', aliases: ['Closeup'], category: 'Personal Care' },
  { name: 'Oral-B', category: 'Personal Care' },
  { name: 'Fogg', category: 'Personal Care' },
  { name: 'Wild Stone', category: 'Personal Care' },
  { name: 'Boroline', category: 'Personal Care' },
  { name: 'Boroplus', category: 'Personal Care' },
  { name: 'Dabur', category: 'Personal Care' },
  { name: 'Himalaya', category: 'Personal Care' },
  { name: 'Mamaearth', category: 'Personal Care' },
  { name: 'Biotique', category: 'Personal Care' },
  { name: 'Patanjali', category: 'Groceries' },
  { name: 'Cipla', category: 'Medicines' },
  { name: 'Sun Pharma', category: 'Medicines' },
  { name: 'Dr. Reddy', aliases: ['Dr Reddy', "Dr. Reddy's"], category: 'Medicines' },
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
  { name: 'Calpol', category: 'Medicines' },
  { name: 'Digene', category: 'Medicines' },
  { name: 'ENO', category: 'Medicines' },
  { name: 'Odomos', category: 'Personal Care' },
  { name: 'Bayer', category: 'Fertilizers' },
  { name: 'Syngenta', category: 'Fertilizers' },
  { name: 'Coromandel', category: 'Fertilizers' },
  { name: 'IFFCO', category: 'Fertilizers' },
  { name: 'UPL', category: 'Fertilizers' },
  { name: 'Nagarjuna', category: 'Fertilizers' },
  { name: 'Godrej', category: 'Household' },
  { name: 'Surf Excel', category: 'Household' },
  { name: 'Ariel', category: 'Household' },
  { name: 'Tide', category: 'Household' },
  { name: 'Rin', category: 'Household' },
  { name: 'Wheel', category: 'Household' },
  { name: 'Vim', category: 'Household' },
  { name: 'Harpic', category: 'Household' },
  { name: 'Lizol', category: 'Household' },
  { name: 'Colin', category: 'Household' },
  { name: 'Good Knight', category: 'Household' },
  { name: 'Mortein', category: 'Household' },
  { name: 'Hit', category: 'Household' },
  { name: 'Samsung', category: 'Electronics' },
  { name: 'LG', category: 'Electronics' },
  { name: 'Sony', category: 'Electronics' },
  { name: 'Philips', category: 'Electronics' },
  { name: 'Havells', category: 'Electronics' },
  { name: 'Wipro', category: 'Electronics' },
  { name: 'Bajaj', category: 'Electronics' },
  { name: 'Crompton', category: 'Electronics' },
  { name: 'Syska', category: 'Electronics' },
  { name: 'Tata', category: 'Groceries' },
  { name: 'Aashirvaad', category: 'Groceries' },
  { name: 'ITC', category: 'Groceries' },
  { name: 'Parle', category: 'Snacks' },
  { name: 'Britannia', aliases: ['JimJam', 'Jim Jam', 'Good Day', 'Marie Gold', 'Milk Bikis', 'Bourbon'], category: 'Snacks' },
  { name: 'Sunfeast', category: 'Snacks' },
  { name: 'Oreo', category: 'Snacks' },
  { name: 'Cadbury', category: 'Snacks' },
  { name: 'Haldiram', category: 'Snacks' },
  { name: 'Kurkure', category: 'Snacks' },
  { name: 'Bingo', category: 'Snacks' },
  { name: 'Amul', category: 'Groceries' },
  { name: 'Nestle', category: 'Groceries' },
  { name: 'Maggi', category: 'Groceries' },
  { name: 'Fortune', category: 'Groceries' },
  { name: 'Saffola', category: 'Groceries' },
  { name: 'Freedom', category: 'Groceries' },
  { name: 'Gold Winner', category: 'Groceries' },
  { name: 'Kissan', category: 'Groceries' },
  { name: 'Horlicks', category: 'Beverages' },
  { name: 'Bournvita', category: 'Beverages' },
  { name: 'Boost', category: 'Beverages' },
  { name: 'Nescafe', category: 'Beverages' },
  { name: 'Bru', category: 'Beverages' },
  { name: 'Red Label', category: 'Beverages' },
  { name: 'Taj Mahal', category: 'Beverages' },
  { name: 'Bisleri', category: 'Beverages' },
  { name: 'Kinley', category: 'Beverages' },
  { name: 'Coca-Cola', category: 'Beverages' },
  { name: 'Pepsi', category: 'Beverages' },
  { name: 'Sprite', category: 'Beverages' },
  { name: 'Thums Up', category: 'Beverages' },
  { name: 'Maaza', category: 'Beverages' },
  { name: 'Frooti', category: 'Beverages' },
];

const BOILERPLATE_LINE_REGEX =
  /\b(ingredients?|aqua|glycerin|sodium|sulfate|paraben|fragrance|perfume|caution|warning|directions?\s+for\s+use|how\s+to\s+use|for\s+external\s+use|keep\s+out\s+of\s+reach|store\s+in\s+a?\s*cool|manufactured\s+by|marketed\s+by|regd\.?\s*office|customer\s+care|toll\s*free|levercare|feedback|write\s+to|consumercare|www\.|\.com\b|\.in\b|@\w+|fssai|lic\.?\s*no|trademark|proprietary|inclusive\s+of\s+all\s+taxes|incl\.?\s*of\s*all\s*taxes|made\s+in\s+india|net\s*(?:wt|weight|vol|volume|qty)|unit\s+sale\s+price|usp|see\s+(?:bottom|neck|pack|flange|crimp)|under\s+license|all\s+rights\s+reserved|recycle|plastic)\b/i;

const LABEL_PREFIX_REGEX =
  /^(?:M\.?\s*R\.?\s*P|MRP|Batch|B\.?\s*No|Lot|Mfg|MFD|Exp|EXP|Pkd|PKD|Rs\.?|INR|₹|\d+[\s\/.\-]*$)/i;

const INVALID_BATCH_WORDS = new Set([
  'BEFORE',
  'DATE',
  'MONTHS',
  'TAXES',
  'PRICE',
  'INDIA',
  'PACKED',
  'BEST',
  'CODE',
  'NUMBER',
  'ONLY',
  'WITH',
  'FROM',
  'FOR',
  'THE',
  'AND',
  'ALL',
  'USE',
  'INCL',
  'MRP',
  'MFG',
  'EXP',
  'NET',
  'VOL',
]);

/**
 * Validates standard EAN-8, UPC-A (12), EAN-13, or GTIN-14 GS1 check digit
 * so phone/FSSAI/batch numbers are never misclassified as product barcodes.
 */
export function isValidBarcode(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (![8, 12, 13, 14].includes(digits.length)) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  const checkDigit = Number(digits[digits.length - 1]);
  const payload = digits.slice(0, -1);
  let sum = 0;
  // GS1 weights alternate 3, 1 starting from the rightmost payload digit
  for (let i = payload.length - 1, pos = 0; i >= 0; i--, pos++) {
    const d = Number(payload[i]);
    sum += pos % 2 === 0 ? d * 3 : d;
  }
  const computed = (10 - (sum % 10)) % 10;
  return computed === checkDigit;
}

function fixNumericOcrSwaps(token: string): string {
  return token
    .replace(/[OoQD]/g, '0')
    .replace(/[Il|]/g, '1')
    .replace(/[Zz]/g, '2')
    .replace(/[Ss]/g, '5')
    .replace(/[Bb]/g, '8');
}

function isPlausibleDate(dateStr: string): boolean {
  const clean = dateStr.trim();
  const slashParts = clean.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (slashParts) {
    const d = Number(slashParts[1]);
    const m = Number(slashParts[2]);
    let y = Number(slashParts[3]);
    if (y < 100) y += 2000;
    return d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 2018 && y <= 2040;
  }
  const myParts = clean.match(/^(\d{1,2})[\/\-.](\d{2,4})$/);
  if (myParts) {
    const m = Number(myParts[1]);
    let y = Number(myParts[2]);
    if (y < 100) y += 2000;
    return m >= 1 && m <= 12 && y >= 2018 && y <= 2040;
  }
  const ymParts = clean.match(/^(\d{4})[\/\-.](\d{1,2})$/);
  if (ymParts) {
    const y = Number(ymParts[1]);
    const m = Number(ymParts[2]);
    return m >= 1 && m <= 12 && y >= 2018 && y <= 2040;
  }
  const monthWordParts = clean.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s,\-\/]*(\d{2,4})$/i);
  if (monthWordParts) {
    let y = Number(monthWordParts[2]);
    if (y < 100) y += 2000;
    return y >= 2018 && y <= 2040;
  }
  return false;
}

function toComparableTimestamp(dateStr: string): number {
  const slashParts = dateStr.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (slashParts) {
    let y = Number(slashParts[3]);
    if (y < 100) y += 2000;
    return Date.UTC(y, Number(slashParts[2]) - 1, Number(slashParts[1]));
  }
  const myParts = dateStr.match(/^(\d{1,2})[\/\-.](\d{2,4})$/);
  if (myParts) {
    let y = Number(myParts[2]);
    if (y < 100) y += 2000;
    return Date.UTC(y, Number(myParts[1]) - 1, 1);
  }
  const ymParts = dateStr.match(/^(\d{4})[\/\-.](\d{1,2})$/);
  if (ymParts) {
    return Date.UTC(Number(ymParts[1]), Number(ymParts[2]) - 1, 1);
  }
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const wordMatch = dateStr.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s,\-\/]*(\d{2,4})$/i);
  if (wordMatch) {
    const idx = months.indexOf(wordMatch[1].toLowerCase().slice(0, 3));
    let y = Number(wordMatch[2]);
    if (y < 100) y += 2000;
    return Date.UTC(y, Math.max(0, idx), 1);
  }
  return 0;
}

function isMixedCaseOcrNoise(word: string): boolean {
  // Rejects broken OCR artifacts like "WvINIT", "aBCd", "lI0x"
  if (/^[A-Z][a-z]+[A-Z]{2,}$/.test(word)) return true;
  if (/^[a-z]+[A-Z]+[a-zA-Z]*$/.test(word) && !/^(iPhone|iPad|eBay|mRNA)$/i.test(word)) return true;
  const caseTransitions = (word.match(/[a-z][A-Z]|[A-Z][a-z]/g) || []).length;
  return caseTransitions >= 3;
}

function isReadableLabelLine(line: string): boolean {
  const cleaned = line.trim();
  if (cleaned.length < 4 || cleaned.length > 65) return false;
  if (LABEL_PREFIX_REGEX.test(cleaned)) return false;
  if (BOILERPLATE_LINE_REGEX.test(cleaned)) return false;
  if (/[|{}~_^=<>\[\]\\]/.test(cleaned)) return false;

  const letters = (cleaned.match(/[A-Za-z]/g) || []).length;
  const nonSpace = cleaned.replace(/\s+/g, '').length;
  if (letters < 4 || nonSpace === 0 || letters / nonSpace < 0.65) return false;

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.some((w) => isMixedCaseOcrNoise(w))) return false;

  // Reject random consonant/vowel soup or isolated noisy uppercase fragments
  const realWords = words.filter((w) => /^[A-Za-z][A-Za-z'&-]{2,}$/.test(w) && /[aeiouyAEIOUY]/.test(w));
  if (realWords.length === 0) return false;
  // Require either 2+ words or 1 clear dictionary-length capitalized/title word (>=5 letters)
  if (words.length === 1 && realWords[0].length < 5) return false;
  return true;
}

function inferCategoryFromText(text: string, matchedBrandCategory?: string): string {
  if (matchedBrandCategory) return matchedBrandCategory;
  const lower = text.toLowerCase();
  if (/body\s*wash|shower\s*gel|soap|shampoo|lotion|cream|face\s*wash|hair\s*oil|cosmetic|glycerin/.test(lower)) {
    return 'Personal Care';
  }
  if (/tablet|capsule|syrup|\bmg\b|pharma|\brx\b|ointment|drops/.test(lower)) {
    return 'Medicines';
  }
  if (/fertilizer|npk|pesticide|insecticide|herbicide|crop|seed/.test(lower)) {
    return 'Fertilizers';
  }
  if (/detergent|cleaner|dishwash|liquid\s*wash|toilet/.test(lower)) {
    return 'Household';
  }
  if (/watt|volt|\dled\b|charger|cable|appliance/.test(lower)) {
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

const DATE_FRAGMENT =
  '([0-9OoIl]{1,2}[\\/\\-.][0-9OoIl]{1,2}[\\/\\-.][0-9OoIl]{2,4}|[0-9OoIl]{1,2}[\\/\\-.][0-9OoIl]{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*[\\s,\\-\\/]*[0-9OoIl]{2,4}|[0-9OoIl]{4}[\\/\\-.][0-9OoIl]{1,2})';

export function parseProductLabelText(rawText: string): ScannedProductFields {
  const text = rawText.replace(/\r/g, '\n');
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length >= 2);

  // 1. Price / MRP extraction (avoid matching toll-free / pin / year numbers)
  let sellingPrice: number | null = null;
  const priceCandidates = [
    ...text.matchAll(
      /(?:M\.?\s*R\.?\s*P\.?|MRP|MAX\.?\s*RETAIL\s*PRICE)\s*[:.\-]?\s*(?:\([^)]+\))?\s*(?:Rs\.?|INR|₹|Re\.?)?\s*([0-9OoIl]{1,5}(?:[.,][0-9OoIl]{1,2})?)/gi
    ),
    ...text.matchAll(/(?:₹|Rs\.?|INR)\s*([0-9OoIl]{1,5}(?:[.,][0-9OoIl]{1,2})?)(?:\s*\/-)?/gi),
  ];
  for (const m of priceCandidates) {
    const rawNum = fixNumericOcrSwaps((m[1] || '').replace(',', '.'));
    const parsed = Number(rawNum);
    if (!Number.isNaN(parsed) && parsed > 0 && parsed <= 50000 && (parsed < 2018 || parsed > 2035)) {
      sellingPrice = parsed;
      break;
    }
  }

  // 2. Batch / Lot Code extraction (must contain digit or clean alphanumeric code, never boilerplate word)
  let batchCode = '';
  const batchMatch = text.match(
    /(?:Batch\s*(?:No\.?|Code|#)?|B\.?\s*No\.?|Lot\s*(?:No\.?|Code)?|B\.?\s*Code)\s*[:.\-#]?\s*([A-Z0-9][A-Z0-9\-\/]{1,18})/i
  );
  if (batchMatch?.[1]) {
    const candidate = batchMatch[1].trim().toUpperCase();
    if (!INVALID_BATCH_WORDS.has(candidate) && (/\d/.test(candidate) || candidate.length >= 4)) {
      batchCode = candidate;
    }
  }

  // 3. Mfg Date extraction
  let mfgDate = '';
  const mfgRegex = new RegExp(
    `(?:Mfg\\.?\\s*(?:Date|Dt\\.?)?|MFD|Pkd\\.?|PKD|DOM|Packed\\s*on|Date\\s*of\\s*Mfg)\\s*[:.\\-#@]?\\s*${DATE_FRAGMENT}`,
    'i'
  );
  const mfgMatch = text.match(mfgRegex);
  if (mfgMatch?.[1]) {
    const normalized = mfgMatch[1].replace(/[0-9OoIl]+/g, (seg) => fixNumericOcrSwaps(seg)).trim();
    if (isPlausibleDate(normalized)) mfgDate = normalized;
  }

  // 4. Exp Date / Use Before extraction
  let expDate = '';
  const expRegex = new RegExp(
    `(?:Exp\\.?\\s*(?:Date|Dt\\.?)?|EXP|Expiry|Use\\s*Before|Best\\s*Before|Use\\s*By|BB)\\s*[:.\\-#@]?\\s*${DATE_FRAGMENT}`,
    'i'
  );
  const expMatch = text.match(expRegex);
  if (expMatch?.[1]) {
    const normalized = expMatch[1].replace(/[0-9OoIl]+/g, (seg) => fixNumericOcrSwaps(seg)).trim();
    if (isPlausibleDate(normalized)) expDate = normalized;
  } else {
    const monthsMatch = text.match(
      /(?:Best\s*Before|Use\s*Before|Use\s*Within)\s*(\d{1,2}\s*Months?\s*(?:from\s*(?:mfg|pkd|manufacture|packaging))?)/i
    );
    if (monthsMatch?.[1]) {
      expDate = monthsMatch[1].trim();
    }
  }

  // Fallback: if Mfg or Exp is missing, inspect all plausible dates found in text & order chronologically
  if (!mfgDate || !expDate) {
    const allDatesRaw = text.match(new RegExp(DATE_FRAGMENT, 'gi')) || [];
    const validDates = Array.from(
      new Set(
        allDatesRaw
          .map((d) => d.replace(/[0-9OoIl]+/g, (seg) => fixNumericOcrSwaps(seg)).trim())
          .filter(isPlausibleDate)
      )
    ).sort((a, b) => toComparableTimestamp(a) - toComparableTimestamp(b));

    if (validDates.length >= 2) {
      if (!mfgDate) mfgDate = validDates[0];
      if (!expDate && validDates[validDates.length - 1] !== mfgDate) {
        expDate = validDates[validDates.length - 1];
      }
    }
  }

  // 5. Valid Barcode digits (GS1 check digit verified so FSSAI/toll-free numbers never false-match)
  let barcode = '';
  const digitSequences = text.match(/\b\d{8,14}\b/g) || [];
  for (const seq of digitSequences) {
    if (isValidBarcode(seq)) {
      barcode = seq;
      break;
    }
  }

  // 6. Company / Brand (strictly known brands or explicit Company/Brand labels — never random garbage)
  let brand = '';
  let matchedBrandCategory: string | undefined;
  const known = KNOWN_INDIAN_BRANDS.find((b) => {
    const names = [b.name, ...(b.aliases || [])];
    return names.some((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text));
  });

  if (known) {
    brand = known.name;
    matchedBrandCategory = known.category;
  } else {
    const brandLabelMatch = text.match(/(?:Company|Brand)\s*[:.\-]\s*([A-Za-z0-9 &.,'-]{2,35})/i);
    if (brandLabelMatch?.[1] && isReadableLabelLine(brandLabelMatch[1])) {
      brand = brandLabelMatch[1].trim().split(/[,\n]/)[0].trim();
    }
  }

  // 7. Product Name / Model & Quantity (strictly quality-checked readable lines)
  let name = '';
  const modelMatch = text.match(
    /(?:Product\s*Name|Item\s*Name|Model\s*(?:No\.?|Name)?)\s*[:.\-]\s*([^\n]{3,60})/i
  );
  if (modelMatch?.[1] && isReadableLabelLine(modelMatch[1])) {
    name = modelMatch[1].trim();
  } else {
    const readableLines = lines.filter(isReadableLabelLine);
    const nonBrandLine = readableLines.find(
      (l) => l.toLowerCase() !== brand.toLowerCase() && !/^the\s|^and\s/i.test(l)
    );
    if (brand && nonBrandLine) {
      name = nonBrandLine.slice(0, 60);
    } else if (!brand && readableLines.length >= 1) {
      // Only take top clean line if it clearly looks like a title (avoid forcing low-quality noise into Brand)
      name = readableLines[0].slice(0, 60);
    }
  }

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
    description: lines.filter(isReadableLabelLine).slice(0, 3).join(' • ').slice(0, 160),
    rawText: rawText.trim(),
  };
}
