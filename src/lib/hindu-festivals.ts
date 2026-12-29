export type FestivalMotif =
  | 'diya'
  | 'kite_sun'
  | 'trishul'
  | 'holi'
  | 'kalash'
  | 'ganesha'
  | 'flute'
  | 'dhanush'
  | 'hanuman'
  | 'rakhi'
  | 'om'
  | 'tricolor'
  | 'newyear';

export interface FestivalInfo {
  id: string;
  date: string; // YYYY-MM-DD in IST
  name: string;
  greeting: string;
  hinduMonth: string;
  motif: FestivalMotif;
  accentGradient: string;
}

const FIXED_ANNUAL_FESTIVALS: Array<Omit<FestivalInfo, 'date'> & { monthDay: string }> = [
  {
    id: 'new-year',
    monthDay: '01-01',
    name: 'New Year',
    greeting: 'Happy New Year!',
    hinduMonth: 'Pausha',
    motif: 'newyear',
    accentGradient: 'from-amber-500 via-yellow-500 to-orange-500',
  },
  {
    id: 'bhogi',
    monthDay: '01-14',
    name: 'Bhogi / Lohri',
    greeting: 'Happy Bhogi!',
    hinduMonth: 'Pausha • Makara Sankramana',
    motif: 'kite_sun',
    accentGradient: 'from-orange-500 via-amber-500 to-yellow-500',
  },
  {
    id: 'sankranti',
    monthDay: '01-15',
    name: 'Makar Sankranti / Pongal',
    greeting: 'Happy Makar Sankranti!',
    hinduMonth: 'Magha / Uttarayana Punyakala',
    motif: 'kite_sun',
    accentGradient: 'from-amber-500 via-orange-500 to-rose-500',
  },
  {
    id: 'kanuma',
    monthDay: '01-16',
    name: 'Kanuma',
    greeting: 'Happy Kanuma!',
    hinduMonth: 'Magha',
    motif: 'kite_sun',
    accentGradient: 'from-amber-500 to-emerald-500',
  },
  {
    id: 'republic-day',
    monthDay: '01-26',
    name: 'Republic Day',
    greeting: 'Happy Republic Day!',
    hinduMonth: 'Magha • National Festival',
    motif: 'tricolor',
    accentGradient: 'from-orange-500 via-slate-100 to-emerald-600',
  },
  {
    id: 'independence-day',
    monthDay: '08-15',
    name: 'Independence Day',
    greeting: 'Happy Independence Day!',
    hinduMonth: 'Shravana • National Festival',
    motif: 'tricolor',
    accentGradient: 'from-orange-500 via-slate-100 to-emerald-600',
  },
  {
    id: 'gandhi-jayanti',
    monthDay: '10-02',
    name: 'Gandhi Jayanti',
    greeting: 'Remembering Mahatma Gandhi',
    hinduMonth: 'Ashwin • National Festival',
    motif: 'tricolor',
    accentGradient: 'from-orange-500 via-slate-100 to-emerald-600',
  },
];

// Exact Drik Panchang IST dates for Hindu lunar festivals (2026 - 2028)
const PANCHANG_FESTIVALS: FestivalInfo[] = [
  {
    id: 'vaikuntha-ekadashi-2026',
    date: '2026-12-20',
    name: 'Vaikuntha Ekadashi & Gita Jayanti',
    greeting: 'Subha Vaikuntha Ekadashi!',
    hinduMonth: 'Margashirsha Shukla Ekadashi',
    motif: 'om',
    accentGradient: 'from-indigo-500 via-violet-500 to-amber-400',
  },
  // 2027
  {
    id: 'maha-shivaratri-2027',
    date: '2027-03-06',
    name: 'Maha Shivaratri',
    greeting: 'Om Namah Shivaya • Maha Shivaratri!',
    hinduMonth: 'Phalguna Krishna Chaturdashi',
    motif: 'trishul',
    accentGradient: 'from-indigo-600 via-blue-700 to-slate-900',
  },
  {
    id: 'holika-dahan-2027',
    date: '2027-03-21',
    name: 'Holika Dahan',
    greeting: 'Happy Holika Dahan!',
    hinduMonth: 'Phalguna Purnima',
    motif: 'holi',
    accentGradient: 'from-pink-500 via-amber-500 to-violet-500',
  },
  {
    id: 'holi-2027',
    date: '2027-03-22',
    name: 'Holi',
    greeting: 'Happy Holi!',
    hinduMonth: 'Chaitra Krishna Pratipada',
    motif: 'holi',
    accentGradient: 'from-pink-500 via-purple-500 to-emerald-500',
  },
  {
    id: 'ugadi-2027',
    date: '2027-04-07',
    name: 'Ugadi / Gudi Padwa',
    greeting: 'Subha Ugadi • Hindu New Year!',
    hinduMonth: 'Chaitra Shukla Pratipada',
    motif: 'kalash',
    accentGradient: 'from-emerald-500 via-amber-500 to-orange-500',
  },
  {
    id: 'rama-navami-2027',
    date: '2027-04-15',
    name: 'Sri Rama Navami',
    greeting: 'Happy Sri Rama Navami!',
    hinduMonth: 'Chaitra Shukla Navami',
    motif: 'dhanush',
    accentGradient: 'from-amber-500 via-orange-600 to-rose-600',
  },
  {
    id: 'hanuman-jayanti-2027',
    date: '2027-04-20',
    name: 'Hanuman Jayanti',
    greeting: 'Jai Hanuman • Hanuman Jayanti!',
    hinduMonth: 'Chaitra Purnima',
    motif: 'hanuman',
    accentGradient: 'from-orange-500 via-red-500 to-amber-500',
  },
  {
    id: 'akshaya-tritiya-2027',
    date: '2027-05-09',
    name: 'Akshaya Tritiya',
    greeting: 'Subha Akshaya Tritiya!',
    hinduMonth: 'Vaishakha Shukla Tritiya',
    motif: 'kalash',
    accentGradient: 'from-yellow-500 via-amber-500 to-orange-500',
  },
  {
    id: 'guru-purnima-2027',
    date: '2027-07-18',
    name: 'Guru Purnima',
    greeting: 'Happy Guru Purnima!',
    hinduMonth: 'Ashadha Purnima',
    motif: 'om',
    accentGradient: 'from-amber-500 via-orange-500 to-indigo-600',
  },
  {
    id: 'raksha-bandhan-2027',
    date: '2027-08-17',
    name: 'Raksha Bandhan',
    greeting: 'Happy Raksha Bandhan!',
    hinduMonth: 'Shravana Purnima',
    motif: 'rakhi',
    accentGradient: 'from-rose-500 via-pink-500 to-amber-500',
  },
  {
    id: 'janmashtami-2027',
    date: '2027-08-25',
    name: 'Sri Krishna Janmashtami',
    greeting: 'Happy Janmashtami!',
    hinduMonth: 'Bhadrapada Krishna Ashtami',
    motif: 'flute',
    accentGradient: 'from-indigo-600 via-cyan-600 to-emerald-500',
  },
  {
    id: 'ganesh-chaturthi-2027',
    date: '2027-09-04',
    name: 'Ganesh Chaturthi',
    greeting: 'Ganpati Bappa Morya!',
    hinduMonth: 'Bhadrapada Shukla Chaturthi',
    motif: 'ganesha',
    accentGradient: 'from-orange-500 via-rose-500 to-amber-500',
  },
  {
    id: 'onam-2027',
    date: '2027-09-12',
    name: 'Onam (Thiruvonam)',
    greeting: 'Happy Onam!',
    hinduMonth: 'Chingam • Thiruvonam',
    motif: 'kalash',
    accentGradient: 'from-yellow-500 via-emerald-500 to-orange-500',
  },
  {
    id: 'navratri-2027',
    date: '2027-09-30',
    name: 'Shardiya Navratri',
    greeting: 'Subha Navratri!',
    hinduMonth: 'Ashwin Shukla Pratipada',
    motif: 'kalash',
    accentGradient: 'from-rose-500 via-orange-500 to-amber-500',
  },
  {
    id: 'dussehra-2027',
    date: '2027-10-09',
    name: 'Dussehra (Vijayadashami)',
    greeting: 'Happy Vijayadashami / Dussehra!',
    hinduMonth: 'Ashwin Shukla Dashami',
    motif: 'dhanush',
    accentGradient: 'from-orange-600 via-amber-500 to-rose-600',
  },
  {
    id: 'karwa-chauth-2027',
    date: '2027-10-18',
    name: 'Karwa Chauth',
    greeting: 'Happy Karwa Chauth!',
    hinduMonth: 'Kartika Krishna Chaturthi',
    motif: 'kalash',
    accentGradient: 'from-rose-500 via-red-500 to-amber-500',
  },
  {
    id: 'dhanteras-2027',
    date: '2027-10-27',
    name: 'Dhanteras',
    greeting: 'Subha Dhanteras!',
    hinduMonth: 'Kartika Krishna Trayodashi',
    motif: 'diya',
    accentGradient: 'from-amber-500 via-yellow-500 to-orange-600',
  },
  {
    id: 'diwali-2027',
    date: '2027-10-29',
    name: 'Diwali / Deepavali',
    greeting: 'Subha Deepavali • Happy Diwali!',
    hinduMonth: 'Kartika Amavasya',
    motif: 'diya',
    accentGradient: 'from-amber-500 via-orange-500 to-rose-600',
  },
  {
    id: 'bhai-dooj-2027',
    date: '2027-10-31',
    name: 'Bhai Dooj',
    greeting: 'Happy Bhai Dooj!',
    hinduMonth: 'Kartika Shukla Dwitiya',
    motif: 'diya',
    accentGradient: 'from-orange-500 via-rose-500 to-amber-500',
  },
  // 2028
  {
    id: 'maha-shivaratri-2028',
    date: '2028-02-23',
    name: 'Maha Shivaratri',
    greeting: 'Om Namah Shivaya • Maha Shivaratri!',
    hinduMonth: 'Phalguna Krishna Chaturdashi',
    motif: 'trishul',
    accentGradient: 'from-indigo-600 via-blue-700 to-slate-900',
  },
  {
    id: 'holika-dahan-2028',
    date: '2028-03-10',
    name: 'Holika Dahan',
    greeting: 'Happy Holika Dahan!',
    hinduMonth: 'Phalguna Purnima',
    motif: 'holi',
    accentGradient: 'from-pink-500 via-amber-500 to-violet-500',
  },
  {
    id: 'holi-2028',
    date: '2028-03-11',
    name: 'Holi',
    greeting: 'Happy Holi!',
    hinduMonth: 'Chaitra Krishna Pratipada',
    motif: 'holi',
    accentGradient: 'from-pink-500 via-purple-500 to-emerald-500',
  },
  {
    id: 'ugadi-2028',
    date: '2028-03-27',
    name: 'Ugadi / Gudi Padwa',
    greeting: 'Subha Ugadi • Vikram Samvat 2085!',
    hinduMonth: 'Chaitra Shukla Pratipada',
    motif: 'kalash',
    accentGradient: 'from-emerald-500 via-amber-500 to-orange-500',
  },
  {
    id: 'rama-navami-2028',
    date: '2028-04-03',
    name: 'Sri Rama Navami',
    greeting: 'Happy Sri Rama Navami!',
    hinduMonth: 'Chaitra Shukla Navami',
    motif: 'dhanush',
    accentGradient: 'from-amber-500 via-orange-600 to-rose-600',
  },
  {
    id: 'hanuman-jayanti-2028',
    date: '2028-04-09',
    name: 'Hanuman Jayanti',
    greeting: 'Jai Hanuman • Hanuman Jayanti!',
    hinduMonth: 'Chaitra Purnima',
    motif: 'hanuman',
    accentGradient: 'from-orange-500 via-red-500 to-amber-500',
  },
  {
    id: 'akshaya-tritiya-2028',
    date: '2028-04-27',
    name: 'Akshaya Tritiya',
    greeting: 'Subha Akshaya Tritiya!',
    hinduMonth: 'Vaishakha Shukla Tritiya',
    motif: 'kalash',
    accentGradient: 'from-yellow-500 via-amber-500 to-orange-500',
  },
  {
    id: 'guru-purnima-2028',
    date: '2028-07-06',
    name: 'Guru Purnima',
    greeting: 'Happy Guru Purnima!',
    hinduMonth: 'Ashadha Purnima',
    motif: 'om',
    accentGradient: 'from-amber-500 via-orange-500 to-indigo-600',
  },
  {
    id: 'raksha-bandhan-2028',
    date: '2028-08-05',
    name: 'Raksha Bandhan',
    greeting: 'Happy Raksha Bandhan!',
    hinduMonth: 'Shravana Purnima',
    motif: 'rakhi',
    accentGradient: 'from-rose-500 via-pink-500 to-amber-500',
  },
  {
    id: 'janmashtami-2028',
    date: '2028-08-13',
    name: 'Sri Krishna Janmashtami',
    greeting: 'Happy Janmashtami!',
    hinduMonth: 'Bhadrapada Krishna Ashtami',
    motif: 'flute',
    accentGradient: 'from-indigo-600 via-cyan-600 to-emerald-500',
  },
  {
    id: 'ganesh-chaturthi-2028',
    date: '2028-08-23',
    name: 'Ganesh Chaturthi',
    greeting: 'Ganpati Bappa Morya!',
    hinduMonth: 'Bhadrapada Shukla Chaturthi',
    motif: 'ganesha',
    accentGradient: 'from-orange-500 via-rose-500 to-amber-500',
  },
  {
    id: 'dussehra-2028',
    date: '2028-09-27',
    name: 'Dussehra (Vijayadashami)',
    greeting: 'Happy Vijayadashami / Dussehra!',
    hinduMonth: 'Ashwin Shukla Dashami',
    motif: 'dhanush',
    accentGradient: 'from-orange-600 via-amber-500 to-rose-600',
  },
  {
    id: 'dhanteras-2028',
    date: '2028-10-15',
    name: 'Dhanteras',
    greeting: 'Subha Dhanteras!',
    hinduMonth: 'Kartika Krishna Trayodashi',
    motif: 'diya',
    accentGradient: 'from-amber-500 via-yellow-500 to-orange-600',
  },
  {
    id: 'diwali-2028',
    date: '2028-10-17',
    name: 'Diwali / Deepavali',
    greeting: 'Subha Deepavali • Happy Diwali!',
    hinduMonth: 'Kartika Amavasya',
    motif: 'diya',
    accentGradient: 'from-amber-500 via-orange-500 to-rose-600',
  },
  {
    id: 'bhai-dooj-2028',
    date: '2028-10-20',
    name: 'Bhai Dooj',
    greeting: 'Happy Bhai Dooj!',
    hinduMonth: 'Kartika Shukla Dwitiya',
    motif: 'diya',
    accentGradient: 'from-orange-500 via-rose-500 to-amber-500',
  },
  {
    id: 'chhath-puja-2028',
    date: '2028-10-23',
    name: 'Chhath Puja',
    greeting: 'Happy Chhath Puja!',
    hinduMonth: 'Kartika Shukla Shashthi',
    motif: 'kite_sun',
    accentGradient: 'from-amber-500 via-orange-500 to-rose-500',
  },
];

export function getIstYyyyMmDd(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

export function getIndianSakaDateLabel(now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      calendar: 'indian',
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);
  } catch {
    return '';
  }
}

function getAllFestivalsForYears(years: number[]): FestivalInfo[] {
  const fixed: FestivalInfo[] = [];
  for (const yr of years) {
    for (const f of FIXED_ANNUAL_FESTIVALS) {
      fixed.push({
        id: `${f.id}-${yr}`,
        date: `${yr}-${f.monthDay}`,
        name: f.name,
        greeting: f.greeting,
        hinduMonth: f.hinduMonth,
        motif: f.motif,
        accentGradient: f.accentGradient,
      });
    }
  }
  return [...PANCHANG_FESTIVALS, ...fixed].sort((a, b) => a.date.localeCompare(b.date));
}

export function getFestivalForDate(now: Date = new Date()): FestivalInfo | null {
  const ymd = getIstYyyyMmDd(now);
  const year = Number(ymd.slice(0, 4)) || 2026;
  const all = getAllFestivalsForYears([year]);
  return all.find((f) => f.date === ymd) ?? null;
}

export function getUpcomingFestivals(now: Date = new Date(), limit = 8): FestivalInfo[] {
  const ymd = getIstYyyyMmDd(now);
  const year = Number(ymd.slice(0, 4)) || 2026;
  const all = getAllFestivalsForYears([year, year + 1]);
  return all.filter((f) => f.date >= ymd).slice(0, limit);
}

export function getNextFestival(now: Date = new Date()): FestivalInfo | null {
  const list = getUpcomingFestivals(now, 1);
  return list[0] ?? null;
}
