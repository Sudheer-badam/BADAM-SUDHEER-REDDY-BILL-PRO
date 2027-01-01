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

export type FestivalCategory =
  | 'Hindu'
  | 'National'
  | 'Sikh'
  | 'Islamic'
  | 'Christian'
  | 'Jain'
  | 'Buddhist'
  | 'Modern'
  | 'Observance';

export interface FestivalInfo {
  id: string;
  date: string; // YYYY-MM-DD in IST
  month: string;
  gregDate: string;
  name: string;
  greeting: string;
  hinduMonth: string;
  category: FestivalCategory;
  motif: FestivalMotif;
  accentGradient: string;
}

export const DRIKPANCHANG_2027_URL =
  'https://www.drikpanchang.com/calendars/indian/indiancalendar.html?year=2027';

export const FESTIVAL_MONTHS_2027 = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

// Complete 2027 Indian Festivals List sourced from Drik Panchang (indiancalendar.html?year=2027)
export const INDIAN_FESTIVALS_2027: FestivalInfo[] = [
  {
    "id": "2027-01-01-english-new-year",
    "date": "2027-01-01",
    "month": "January",
    "gregDate": "January 1, 2027, Friday",
    "name": "English New Year",
    "greeting": "Happy English New Year!",
    "hinduMonth": "first day of Gregorian calendar",
    "category": "Christian",
    "motif": "newyear",
    "accentGradient": "from-sky-500 via-indigo-500 to-amber-400"
  },
  {
    "id": "2027-01-12-swami-vivekananda-jayanti",
    "date": "2027-01-12",
    "month": "January",
    "gregDate": "January 12, 2027, Tuesday",
    "name": "Swami Vivekananda Jayanti",
    "greeting": "Happy Swami Vivekananda Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "kalash",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-01-12-national-youth-day",
    "date": "2027-01-12",
    "month": "January",
    "gregDate": "January 12, 2027, Tuesday",
    "name": "National Youth Day",
    "greeting": "Happy National Youth Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-01-14-lohri",
    "date": "2027-01-14",
    "month": "January",
    "gregDate": "January 14, 2027, Thursday",
    "name": "Lohri",
    "greeting": "Happy Lohri!",
    "hinduMonth": "day before Makara Sankranti",
    "category": "Sikh",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-01-15-guru-gobind-singh-jayanti",
    "date": "2027-01-15",
    "month": "January",
    "gregDate": "January 15, 2027, Friday",
    "name": "Guru Gobind Singh Jayanti",
    "greeting": "Happy Guru Gobind Singh Jayanti!",
    "hinduMonth": "Pausha, Shukla Saptami",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-01-15-makara-sankranti",
    "date": "2027-01-15",
    "month": "January",
    "gregDate": "January 15, 2027, Friday",
    "name": "Makara Sankranti",
    "greeting": "Happy Makara Sankranti!",
    "hinduMonth": "Dhanu to Makara transit of Sun",
    "category": "Hindu",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-01-15-pongal",
    "date": "2027-01-15",
    "month": "January",
    "gregDate": "January 15, 2027, Friday",
    "name": "Pongal",
    "greeting": "Happy Pongal!",
    "hinduMonth": "on Makara Sankranti day",
    "category": "Hindu",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-01-19-tailang-swami-jayanti",
    "date": "2027-01-19",
    "month": "January",
    "gregDate": "January 19, 2027, Tuesday",
    "name": "Tailang Swami Jayanti",
    "greeting": "Happy Tailang Swami Jayanti!",
    "hinduMonth": "Pausha, Shukla Ekadashi",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-01-23-subhas-chandra-bose-jayanti",
    "date": "2027-01-23",
    "month": "January",
    "gregDate": "January 23, 2027, Saturday",
    "name": "Subhas Chandra Bose Jayanti",
    "greeting": "Happy Subhas Chandra Bose Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-01-26-republic-day",
    "date": "2027-01-26",
    "month": "January",
    "gregDate": "January 26, 2027, Tuesday",
    "name": "Republic Day",
    "greeting": "Happy Republic Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-01-28-vivekananda-jayanti-samvat",
    "date": "2027-01-28",
    "month": "January",
    "gregDate": "January 28, 2027, Thursday",
    "name": "Vivekananda Jayanti *Samvat",
    "greeting": "Happy Vivekananda Jayanti *Samvat!",
    "hinduMonth": "Magha, Krishna Saptami",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-01-30-gandhi-punyatithi",
    "date": "2027-01-30",
    "month": "January",
    "gregDate": "January 30, 2027, Saturday",
    "name": "Gandhi Punyatithi",
    "greeting": "Gandhi Punyatithi",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "kalash",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-02-04-world-cancer-day",
    "date": "2027-02-04",
    "month": "February",
    "gregDate": "February 4, 2027, Thursday",
    "name": "World Cancer Day",
    "greeting": "World Cancer Day",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-02-11-vasant-panchami",
    "date": "2027-02-11",
    "month": "February",
    "gregDate": "February 11, 2027, Thursday",
    "name": "Vasant Panchami",
    "greeting": "Happy Vasant Panchami!",
    "hinduMonth": "Magha, Shukla Panchami",
    "category": "Hindu",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-02-14-valentine-s-day",
    "date": "2027-02-14",
    "month": "February",
    "gregDate": "February 14, 2027, Sunday",
    "name": "Valentine's Day",
    "greeting": "Happy Valentine's Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-02-19-chhatrapati-shivaji-maharaj-jayanti",
    "date": "2027-02-19",
    "month": "February",
    "gregDate": "February 19, 2027, Friday",
    "name": "Chhatrapati Shivaji Maharaj Jayanti",
    "greeting": "Happy Chhatrapati Shivaji Maharaj Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "kalash",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-02-20-guru-ravidas-jayanti",
    "date": "2027-02-20",
    "month": "February",
    "gregDate": "February 20, 2027, Saturday",
    "name": "Guru Ravidas Jayanti",
    "greeting": "Happy Guru Ravidas Jayanti!",
    "hinduMonth": "Magha, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-03-02-maharishi-dayanand-saraswati-jayanti",
    "date": "2027-03-02",
    "month": "March",
    "gregDate": "March 2, 2027, Tuesday",
    "name": "Maharishi Dayanand Saraswati Jayanti",
    "greeting": "Happy Maharishi Dayanand Saraswati Jayanti!",
    "hinduMonth": "Phalguna, Krishna Dashami",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-03-05-jamat-ul-vida",
    "date": "2027-03-05",
    "month": "March",
    "gregDate": "March 5, 2027, Friday",
    "name": "Jamat Ul-Vida",
    "greeting": "Happy Jamat Ul-Vida!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-03-06-maha-shivaratri",
    "date": "2027-03-06",
    "month": "March",
    "gregDate": "March 6, 2027, Saturday",
    "name": "Maha Shivaratri",
    "greeting": "Happy Maha Shivaratri!",
    "hinduMonth": "Phalguna, Krishna Chaturdashi",
    "category": "Hindu",
    "motif": "trishul",
    "accentGradient": "from-indigo-600 via-blue-700 to-slate-900"
  },
  {
    "id": "2027-03-08-international-women-s-day",
    "date": "2027-03-08",
    "month": "March",
    "gregDate": "March 8, 2027, Monday",
    "name": "International Women's Day",
    "greeting": "Happy International Women's Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-03-10-ramakrishna-jayanti",
    "date": "2027-03-10",
    "month": "March",
    "gregDate": "March 10, 2027, Wednesday",
    "name": "Ramakrishna Jayanti",
    "greeting": "Happy Ramakrishna Jayanti!",
    "hinduMonth": "Phalguna, Shukla Dwitiya",
    "category": "Hindu",
    "motif": "flute",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-03-10-eid-al-fitr",
    "date": "2027-03-10",
    "month": "March",
    "gregDate": "March 10, 2027, Wednesday",
    "name": "Eid al-Fitr",
    "greeting": "Happy Eid al-Fitr!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-03-10-ramadan",
    "date": "2027-03-10",
    "month": "March",
    "gregDate": "March 10, 2027, Wednesday",
    "name": "Ramadan",
    "greeting": "Happy Ramadan!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-03-21-chhoti-holi",
    "date": "2027-03-21",
    "month": "March",
    "gregDate": "March 21, 2027, Sunday",
    "name": "Chhoti Holi",
    "greeting": "Happy Chhoti Holi!",
    "hinduMonth": "Phalguna, Shukla Purnima",
    "category": "Hindu",
    "motif": "holi",
    "accentGradient": "from-pink-500 via-purple-500 to-emerald-500"
  },
  {
    "id": "2027-03-21-holika-dahan",
    "date": "2027-03-21",
    "month": "March",
    "gregDate": "March 21, 2027, Sunday",
    "name": "Holika Dahan",
    "greeting": "Happy Holika Dahan!",
    "hinduMonth": "Phalguna, Shukla Purnima",
    "category": "Hindu",
    "motif": "holi",
    "accentGradient": "from-pink-500 via-purple-500 to-emerald-500"
  },
  {
    "id": "2027-03-21-vernal-equinox",
    "date": "2027-03-21",
    "month": "March",
    "gregDate": "March 21, 2027, Sunday",
    "name": "Vernal Equinox",
    "greeting": "Happy Vernal Equinox!",
    "hinduMonth": "Astronomy Event",
    "category": "Hindu",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-03-21-parsi-new-year",
    "date": "2027-03-21",
    "month": "March",
    "gregDate": "March 21, 2027, Sunday",
    "name": "Parsi New Year",
    "greeting": "Happy Parsi New Year!",
    "hinduMonth": "based on Parsi calendar",
    "category": "Hindu",
    "motif": "newyear",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-03-22-chaitanya-mahaprabhu-jayanti",
    "date": "2027-03-22",
    "month": "March",
    "gregDate": "March 22, 2027, Monday",
    "name": "Chaitanya Mahaprabhu Jayanti",
    "greeting": "Happy Chaitanya Mahaprabhu Jayanti!",
    "hinduMonth": "Phalguna, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-03-22-holi",
    "date": "2027-03-22",
    "month": "March",
    "gregDate": "March 22, 2027, Monday",
    "name": "Holi",
    "greeting": "Happy Holi!",
    "hinduMonth": "Chaitra, Krishna Pratipada",
    "category": "Hindu",
    "motif": "holi",
    "accentGradient": "from-pink-500 via-purple-500 to-emerald-500"
  },
  {
    "id": "2027-03-23-shaheed-diwas",
    "date": "2027-03-23",
    "month": "March",
    "gregDate": "March 23, 2027, Tuesday",
    "name": "Shaheed Diwas",
    "greeting": "Shaheed Diwas",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-03-25-chhatrapati-shivaji-maharaj-jayanti",
    "date": "2027-03-25",
    "month": "March",
    "gregDate": "March 25, 2027, Thursday",
    "name": "Chhatrapati Shivaji Maharaj Jayanti",
    "greeting": "Happy Chhatrapati Shivaji Maharaj Jayanti!",
    "hinduMonth": "Chaitra, Krishna Tritiya",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-03-26-good-friday",
    "date": "2027-03-26",
    "month": "March",
    "gregDate": "March 26, 2027, Friday",
    "name": "Good Friday",
    "greeting": "Happy Good Friday!",
    "hinduMonth": "based on Christian calendar",
    "category": "Christian",
    "motif": "kalash",
    "accentGradient": "from-sky-500 via-indigo-500 to-amber-400"
  },
  {
    "id": "2027-03-28-easter",
    "date": "2027-03-28",
    "month": "March",
    "gregDate": "March 28, 2027, Sunday",
    "name": "Easter",
    "greeting": "Happy Easter!",
    "hinduMonth": "based on Christian calendar",
    "category": "Christian",
    "motif": "kalash",
    "accentGradient": "from-sky-500 via-indigo-500 to-amber-400"
  },
  {
    "id": "2027-04-01-bank-s-holiday",
    "date": "2027-04-01",
    "month": "April",
    "gregDate": "April 1, 2027, Thursday",
    "name": "Bank's Holiday",
    "greeting": "Happy Bank's Holiday!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "holi",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-04-07-ugadi",
    "date": "2027-04-07",
    "month": "April",
    "gregDate": "April 7, 2027, Wednesday",
    "name": "Ugadi",
    "greeting": "Happy Ugadi!",
    "hinduMonth": "Chaitra, Shukla Pratipada",
    "category": "Hindu",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-04-07-gudi-padwa",
    "date": "2027-04-07",
    "month": "April",
    "gregDate": "April 7, 2027, Wednesday",
    "name": "Gudi Padwa",
    "greeting": "Happy Gudi Padwa!",
    "hinduMonth": "Chaitra, Shukla Pratipada",
    "category": "Hindu",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-04-08-jhulelal-jayanti",
    "date": "2027-04-08",
    "month": "April",
    "gregDate": "April 8, 2027, Thursday",
    "name": "Jhulelal Jayanti",
    "greeting": "Happy Jhulelal Jayanti!",
    "hinduMonth": "Chaitra, Shukla Pratipada/Dwitiya",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-04-14-solar-new-year",
    "date": "2027-04-14",
    "month": "April",
    "gregDate": "April 14, 2027, Wednesday",
    "name": "Solar New Year",
    "greeting": "Happy Solar New Year!",
    "hinduMonth": "first day of Hindu Solar calendar",
    "category": "Hindu",
    "motif": "newyear",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-04-14-ambedkar-jayanti",
    "date": "2027-04-14",
    "month": "April",
    "gregDate": "April 14, 2027, Wednesday",
    "name": "Ambedkar Jayanti",
    "greeting": "Happy Ambedkar Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-04-14-baisakhi",
    "date": "2027-04-14",
    "month": "April",
    "gregDate": "April 14, 2027, Wednesday",
    "name": "Baisakhi",
    "greeting": "Happy Baisakhi!",
    "hinduMonth": "observed on Mesha Sankranti",
    "category": "Sikh",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-04-15-rama-navami",
    "date": "2027-04-15",
    "month": "April",
    "gregDate": "April 15, 2027, Thursday",
    "name": "Rama Navami",
    "greeting": "Happy Rama Navami!",
    "hinduMonth": "Chaitra, Shukla Navami",
    "category": "Hindu",
    "motif": "dhanush",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-04-19-mahavir-swami-jayanti",
    "date": "2027-04-19",
    "month": "April",
    "gregDate": "April 19, 2027, Monday",
    "name": "Mahavir Swami Jayanti",
    "greeting": "Happy Mahavir Swami Jayanti!",
    "hinduMonth": "Chaitra, Shukla Trayodashi",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-04-22-earth-day",
    "date": "2027-04-22",
    "month": "April",
    "gregDate": "April 22, 2027, Thursday",
    "name": "Earth Day",
    "greeting": "Happy Earth Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-05-01-international-workers-day",
    "date": "2027-05-01",
    "month": "May",
    "gregDate": "May 1, 2027, Saturday",
    "name": "International Workers' Day",
    "greeting": "Happy International Workers' Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-05-02-vallabhacharya-jayanti",
    "date": "2027-05-02",
    "month": "May",
    "gregDate": "May 2, 2027, Sunday",
    "name": "Vallabhacharya Jayanti",
    "greeting": "Happy Vallabhacharya Jayanti!",
    "hinduMonth": "Vaishakha, Krishna Ekadashi",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-05-02-world-laughter-day",
    "date": "2027-05-02",
    "month": "May",
    "gregDate": "May 2, 2027, Sunday",
    "name": "World Laughter Day",
    "greeting": "Happy World Laughter Day!",
    "hinduMonth": "1st Sunday of May",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-05-07-rabindranath-tagore-jayanti",
    "date": "2027-05-07",
    "month": "May",
    "gregDate": "May 7, 2027, Friday",
    "name": "Rabindranath Tagore Jayanti",
    "greeting": "Happy Rabindranath Tagore Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "kalash",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-05-09-mother-s-day",
    "date": "2027-05-09",
    "month": "May",
    "gregDate": "May 9, 2027, Sunday",
    "name": "Mother's Day",
    "greeting": "Happy Mother's Day!",
    "hinduMonth": "2nd Sunday of May",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-05-10-shankaracharya-jayanti",
    "date": "2027-05-10",
    "month": "May",
    "gregDate": "May 10, 2027, Monday",
    "name": "Shankaracharya Jayanti",
    "greeting": "Happy Shankaracharya Jayanti!",
    "hinduMonth": "Vaishakha, Shukla Panchami",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-05-10-surdas-jayanti",
    "date": "2027-05-10",
    "month": "May",
    "gregDate": "May 10, 2027, Monday",
    "name": "Surdas Jayanti",
    "greeting": "Happy Surdas Jayanti!",
    "hinduMonth": "Vaishakha, Shukla Panchami",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-05-17-eid-al-adha",
    "date": "2027-05-17",
    "month": "May",
    "gregDate": "May 17, 2027, Monday",
    "name": "Eid al-Adha",
    "greeting": "Happy Eid al-Adha!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-05-17-bakrid",
    "date": "2027-05-17",
    "month": "May",
    "gregDate": "May 17, 2027, Monday",
    "name": "Bakrid",
    "greeting": "Happy Bakrid!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-05-20-buddha-purnima",
    "date": "2027-05-20",
    "month": "May",
    "gregDate": "May 20, 2027, Thursday",
    "name": "Buddha Purnima",
    "greeting": "Happy Buddha Purnima!",
    "hinduMonth": "Vaishakha, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-05-31-world-no-tobacco-day",
    "date": "2027-05-31",
    "month": "May",
    "gregDate": "May 31, 2027, Monday",
    "name": "World No Tobacco Day",
    "greeting": "World No Tobacco Day",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-06-05-world-environment-day",
    "date": "2027-06-05",
    "month": "June",
    "gregDate": "June 5, 2027, Saturday",
    "name": "World Environment Day",
    "greeting": "Happy World Environment Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-06-06-al-hijra",
    "date": "2027-06-06",
    "month": "June",
    "gregDate": "June 6, 2027, Sunday",
    "name": "Al-Hijra",
    "greeting": "Happy Al-Hijra!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-06-06-islamic-new-year",
    "date": "2027-06-06",
    "month": "June",
    "gregDate": "June 6, 2027, Sunday",
    "name": "Islamic New Year",
    "greeting": "Happy Islamic New Year!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "newyear",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-06-07-maharana-pratap-jayanti",
    "date": "2027-06-07",
    "month": "June",
    "gregDate": "June 7, 2027, Monday",
    "name": "Maharana Pratap Jayanti",
    "greeting": "Happy Maharana Pratap Jayanti!",
    "hinduMonth": "Jyeshtha, Shukla Tritiya",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-06-15-day-of-ashura",
    "date": "2027-06-15",
    "month": "June",
    "gregDate": "June 15, 2027, Tuesday",
    "name": "Day of Ashura",
    "greeting": "Happy Day of Ashura!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-06-15-muharram",
    "date": "2027-06-15",
    "month": "June",
    "gregDate": "June 15, 2027, Tuesday",
    "name": "Muharram",
    "greeting": "Happy Muharram!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-06-18-kabirdas-jayanti",
    "date": "2027-06-18",
    "month": "June",
    "gregDate": "June 18, 2027, Friday",
    "name": "Kabirdas Jayanti",
    "greeting": "Happy Kabirdas Jayanti!",
    "hinduMonth": "Jyeshtha, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-06-20-father-s-day",
    "date": "2027-06-20",
    "month": "June",
    "gregDate": "June 20, 2027, Sunday",
    "name": "Father's Day",
    "greeting": "Happy Father's Day!",
    "hinduMonth": "3rd Sunday of June",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-06-21-longest-day-of-year",
    "date": "2027-06-21",
    "month": "June",
    "gregDate": "June 21, 2027, Monday",
    "name": "Longest Day of Year",
    "greeting": "Happy Longest Day of Year!",
    "hinduMonth": "Astronomy Event",
    "category": "Hindu",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-06-21-international-yoga-day",
    "date": "2027-06-21",
    "month": "June",
    "gregDate": "June 21, 2027, Monday",
    "name": "International Yoga Day",
    "greeting": "Happy International Yoga Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-07-05-jagannath-rathyatra",
    "date": "2027-07-05",
    "month": "July",
    "gregDate": "July 5, 2027, Monday",
    "name": "Jagannath Rathyatra",
    "greeting": "Happy Jagannath Rathyatra!",
    "hinduMonth": "Ashadha, Shukla Dwitiya",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-07-18-guru-purnima",
    "date": "2027-07-18",
    "month": "July",
    "gregDate": "July 18, 2027, Sunday",
    "name": "Guru Purnima",
    "greeting": "Happy Guru Purnima!",
    "hinduMonth": "Ashadha, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-08-01-friendship-day",
    "date": "2027-08-01",
    "month": "August",
    "gregDate": "August 1, 2027, Sunday",
    "name": "Friendship Day",
    "greeting": "Happy Friendship Day!",
    "hinduMonth": "1st Sunday of August",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-08-08-tulsidas-jayanti",
    "date": "2027-08-08",
    "month": "August",
    "gregDate": "August 8, 2027, Sunday",
    "name": "Tulsidas Jayanti",
    "greeting": "Happy Tulsidas Jayanti!",
    "hinduMonth": "Shravana, Shukla Saptami",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-08-15-independence-day",
    "date": "2027-08-15",
    "month": "August",
    "gregDate": "August 15, 2027, Sunday",
    "name": "Independence Day",
    "greeting": "Happy Independence Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-08-15-milad-un-nabi",
    "date": "2027-08-15",
    "month": "August",
    "gregDate": "August 15, 2027, Sunday",
    "name": "Milad un-Nabi",
    "greeting": "Happy Milad un-Nabi!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-08-15-eid-e-milad",
    "date": "2027-08-15",
    "month": "August",
    "gregDate": "August 15, 2027, Sunday",
    "name": "Eid-e-Milad",
    "greeting": "Happy Eid-e-Milad!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-08-17-raksha-bandhan",
    "date": "2027-08-17",
    "month": "August",
    "gregDate": "August 17, 2027, Tuesday",
    "name": "Raksha Bandhan",
    "greeting": "Happy Raksha Bandhan!",
    "hinduMonth": "Shravana, Shukla Purnima",
    "category": "Hindu",
    "motif": "rakhi",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-08-17-rakhi",
    "date": "2027-08-17",
    "month": "August",
    "gregDate": "August 17, 2027, Tuesday",
    "name": "Rakhi",
    "greeting": "Happy Rakhi!",
    "hinduMonth": "Shravana, Shukla Purnima",
    "category": "Hindu",
    "motif": "rakhi",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-08-25-krishna-janmashtami",
    "date": "2027-08-25",
    "month": "August",
    "gregDate": "August 25, 2027, Wednesday",
    "name": "Krishna Janmashtami",
    "greeting": "Happy Krishna Janmashtami!",
    "hinduMonth": "Bhadrapada, Krishna Ashtami",
    "category": "Hindu",
    "motif": "flute",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-09-04-ganesh-chaturthi",
    "date": "2027-09-04",
    "month": "September",
    "gregDate": "September 4, 2027, Saturday",
    "name": "Ganesh Chaturthi",
    "greeting": "Happy Ganesh Chaturthi!",
    "hinduMonth": "Bhadrapada, Shukla Chaturthi",
    "category": "Hindu",
    "motif": "ganesha",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-09-05-teachers-day",
    "date": "2027-09-05",
    "month": "September",
    "gregDate": "September 5, 2027, Sunday",
    "name": "Teachers' Day",
    "greeting": "Happy Teachers' Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-09-12-onam",
    "date": "2027-09-12",
    "month": "September",
    "gregDate": "September 12, 2027, Sunday",
    "name": "Onam",
    "greeting": "Happy Onam!",
    "hinduMonth": "Sun in Simha & Shravana Nakshatra",
    "category": "Hindu",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-09-14-hindi-diwas",
    "date": "2027-09-14",
    "month": "September",
    "gregDate": "September 14, 2027, Tuesday",
    "name": "Hindi Diwas",
    "greeting": "Happy Hindi Diwas!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-09-15-visvesvaraya-jayanti",
    "date": "2027-09-15",
    "month": "September",
    "gregDate": "September 15, 2027, Wednesday",
    "name": "Visvesvaraya Jayanti",
    "greeting": "Happy Visvesvaraya Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "kalash",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-09-15-engineer-s-day",
    "date": "2027-09-15",
    "month": "September",
    "gregDate": "September 15, 2027, Wednesday",
    "name": "Engineer's Day",
    "greeting": "Happy Engineer's Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-09-23-autumnal-equinox",
    "date": "2027-09-23",
    "month": "September",
    "gregDate": "September 23, 2027, Thursday",
    "name": "Autumnal Equinox",
    "greeting": "Happy Autumnal Equinox!",
    "hinduMonth": "Astronomy Event",
    "category": "Hindu",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-09-30-maharaja-agrasen-jayanti",
    "date": "2027-09-30",
    "month": "September",
    "gregDate": "September 30, 2027, Thursday",
    "name": "Maharaja Agrasen Jayanti",
    "greeting": "Happy Maharaja Agrasen Jayanti!",
    "hinduMonth": "Ashwina, Shukla Pratipada",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-02-gandhi-jayanti",
    "date": "2027-10-02",
    "month": "October",
    "gregDate": "October 2, 2027, Saturday",
    "name": "Gandhi Jayanti",
    "greeting": "Happy Gandhi Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-10-07-durga-ashtami",
    "date": "2027-10-07",
    "month": "October",
    "gregDate": "October 7, 2027, Thursday",
    "name": "Durga Ashtami",
    "greeting": "Happy Durga Ashtami!",
    "hinduMonth": "Ashwina, Shukla Ashtami",
    "category": "Hindu",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-08-maha-navami",
    "date": "2027-10-08",
    "month": "October",
    "gregDate": "October 8, 2027, Friday",
    "name": "Maha Navami",
    "greeting": "Happy Maha Navami!",
    "hinduMonth": "Ashwina, Shukla Navami",
    "category": "Hindu",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-09-dussehra",
    "date": "2027-10-09",
    "month": "October",
    "gregDate": "October 9, 2027, Saturday",
    "name": "Dussehra",
    "greeting": "Happy Dussehra!",
    "hinduMonth": "Ashwina, Shukla Dashami",
    "category": "Hindu",
    "motif": "dhanush",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-10-madhvacharya-jayanti",
    "date": "2027-10-10",
    "month": "October",
    "gregDate": "October 10, 2027, Sunday",
    "name": "Madhvacharya Jayanti",
    "greeting": "Happy Madhvacharya Jayanti!",
    "hinduMonth": "Ashwina, Shukla Dashami",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-15-valmiki-jayanti",
    "date": "2027-10-15",
    "month": "October",
    "gregDate": "October 15, 2027, Friday",
    "name": "Valmiki Jayanti",
    "greeting": "Happy Valmiki Jayanti!",
    "hinduMonth": "Ashwina, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-15-meerabai-jayanti",
    "date": "2027-10-15",
    "month": "October",
    "gregDate": "October 15, 2027, Friday",
    "name": "Meerabai Jayanti",
    "greeting": "Happy Meerabai Jayanti!",
    "hinduMonth": "Ashwina, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-18-karwa-chauth",
    "date": "2027-10-18",
    "month": "October",
    "gregDate": "October 18, 2027, Monday",
    "name": "Karwa Chauth",
    "greeting": "Happy Karwa Chauth!",
    "hinduMonth": "Kartika, Krishna Chaturthi",
    "category": "Hindu",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-10-28-narak-chaturdashi",
    "date": "2027-10-28",
    "month": "October",
    "gregDate": "October 28, 2027, Thursday",
    "name": "Narak Chaturdashi",
    "greeting": "Happy Narak Chaturdashi!",
    "hinduMonth": "Kartika, Krishna Chaturdashi",
    "category": "Hindu",
    "motif": "diya",
    "accentGradient": "from-amber-500 via-orange-500 to-rose-600"
  },
  {
    "id": "2027-10-29-lakshmi-puja",
    "date": "2027-10-29",
    "month": "October",
    "gregDate": "October 29, 2027, Friday",
    "name": "Lakshmi Puja",
    "greeting": "Happy Lakshmi Puja!",
    "hinduMonth": "Kartika, Krishna Amavasya",
    "category": "Hindu",
    "motif": "diya",
    "accentGradient": "from-amber-500 via-orange-500 to-rose-600"
  },
  {
    "id": "2027-10-29-diwali",
    "date": "2027-10-29",
    "month": "October",
    "gregDate": "October 29, 2027, Friday",
    "name": "Diwali",
    "greeting": "Happy Diwali!",
    "hinduMonth": "Kartika, Krishna Amavasya",
    "category": "Hindu",
    "motif": "diya",
    "accentGradient": "from-amber-500 via-orange-500 to-rose-600"
  },
  {
    "id": "2027-10-30-govardhan-puja",
    "date": "2027-10-30",
    "month": "October",
    "gregDate": "October 30, 2027, Saturday",
    "name": "Govardhan Puja",
    "greeting": "Happy Govardhan Puja!",
    "hinduMonth": "Kartika, Shukla Pratipada",
    "category": "Hindu",
    "motif": "diya",
    "accentGradient": "from-amber-500 via-orange-500 to-rose-600"
  },
  {
    "id": "2027-10-31-bhaiya-dooj",
    "date": "2027-10-31",
    "month": "October",
    "gregDate": "October 31, 2027, Sunday",
    "name": "Bhaiya Dooj",
    "greeting": "Happy Bhaiya Dooj!",
    "hinduMonth": "Kartika, Shukla Dwitiya",
    "category": "Hindu",
    "motif": "diya",
    "accentGradient": "from-amber-500 via-orange-500 to-rose-600"
  },
  {
    "id": "2027-11-04-chhath-puja",
    "date": "2027-11-04",
    "month": "November",
    "gregDate": "November 4, 2027, Thursday",
    "name": "Chhath Puja",
    "greeting": "Happy Chhath Puja!",
    "hinduMonth": "Kartika, Shukla Shashthi",
    "category": "Hindu",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-11-14-guru-nanak-jayanti",
    "date": "2027-11-14",
    "month": "November",
    "gregDate": "November 14, 2027, Sunday",
    "name": "Guru Nanak Jayanti",
    "greeting": "Happy Guru Nanak Jayanti!",
    "hinduMonth": "Kartika, Shukla Purnima",
    "category": "Hindu",
    "motif": "om",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-11-14-nehru-jayanti",
    "date": "2027-11-14",
    "month": "November",
    "gregDate": "November 14, 2027, Sunday",
    "name": "Nehru Jayanti",
    "greeting": "Happy Nehru Jayanti!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "National",
    "motif": "tricolor",
    "accentGradient": "from-orange-500 via-slate-100 to-emerald-600"
  },
  {
    "id": "2027-11-14-children-s-day",
    "date": "2027-11-14",
    "month": "November",
    "gregDate": "November 14, 2027, Sunday",
    "name": "Children's Day",
    "greeting": "Happy Children's Day!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-12-01-world-aids-day",
    "date": "2027-12-01",
    "month": "December",
    "gregDate": "December 1, 2027, Wednesday",
    "name": "World AIDS Day",
    "greeting": "World AIDS Day",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Modern",
    "motif": "kalash",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-12-12-hazarat-ali-s-birthday",
    "date": "2027-12-12",
    "month": "December",
    "gregDate": "December 12, 2027, Sunday",
    "name": "Hazarat Ali's Birthday",
    "greeting": "Happy Hazarat Ali's Birthday!",
    "hinduMonth": "based on Islamic calendar",
    "category": "Islamic",
    "motif": "kalash",
    "accentGradient": "from-emerald-600 via-teal-600 to-cyan-700"
  },
  {
    "id": "2027-12-22-shortest-day-of-year",
    "date": "2027-12-22",
    "month": "December",
    "gregDate": "December 22, 2027, Wednesday",
    "name": "Shortest Day of Year",
    "greeting": "Happy Shortest Day of Year!",
    "hinduMonth": "Astronomy Event",
    "category": "Hindu",
    "motif": "kite_sun",
    "accentGradient": "from-amber-500 via-orange-500 to-indigo-600"
  },
  {
    "id": "2027-12-25-merry-christmas",
    "date": "2027-12-25",
    "month": "December",
    "gregDate": "December 25, 2027, Saturday",
    "name": "Merry Christmas",
    "greeting": "Merry Christmas!",
    "hinduMonth": "fixed day in Gregorian calendar",
    "category": "Christian",
    "motif": "kalash",
    "accentGradient": "from-sky-500 via-indigo-500 to-amber-400"
  }
];

export function getIstYyyyMmDd(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const y = parts.find((p) => p.type === 'year')?.value || '2027';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

export function getFestivalsForDate(now: Date = new Date()): FestivalInfo[] {
  const ymd = getIstYyyyMmDd(now);
  return INDIAN_FESTIVALS_2027.filter((f) => f.date === ymd);
}

export function getFestivalForDate(now: Date = new Date()): FestivalInfo | null {
  const matches = getFestivalsForDate(now);
  if (matches.length === 0) return null;
  return matches.find((m) => m.category === 'Hindu' || m.category === 'National') ?? matches[0];
}

export function getUpcomingFestivals(now: Date = new Date(), limit = 12): FestivalInfo[] {
  const ymd = getIstYyyyMmDd(now);
  const upcoming = INDIAN_FESTIVALS_2027.filter((f) => f.date >= ymd);
  if (upcoming.length > 0) return upcoming.slice(0, limit);
  return INDIAN_FESTIVALS_2027.slice(0, limit);
}

export function getNextFestival(now: Date = new Date()): FestivalInfo | null {
  const list = getUpcomingFestivals(now, 1);
  return list[0] ?? null;
}
