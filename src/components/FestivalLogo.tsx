'use client';

import React, { useEffect, useState } from 'react';
import {
  DRIKPANCHANG_2027_URL,
  FESTIVAL_MONTHS_2027,
  FestivalInfo,
  FestivalMotif,
  INDIAN_FESTIVALS_2027,
  getFestivalForDate,
  getFestivalsForDate,
  getNextFestival,
} from '@/lib/hindu-festivals';
import { ExternalLink, ListFilter, Search, Sparkles, X } from 'lucide-react';

export function FestivalSvgEmblem({
  motif,
  size = 32,
  className = '',
}: {
  motif: FestivalMotif;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`bg-${motif}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fff7ed" />
          <stop offset="100%" stopColor="#fed7aa" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#bg-${motif})`} stroke="#f59e0b" strokeWidth="2.5" />

      {motif === 'diya' && (
        <>
          <path d="M32 10C28 17 25 22 25 26C25 30 28 33 32 33C36 33 39 30 39 26C39 22 36 17 32 10Z" fill="#f97316" />
          <path d="M32 16C30 20 29 23 29 26C29 28 30.3 30 32 30C33.7 30 35 28 35 26C35 23 34 20 32 16Z" fill="#fde047" />
          <path d="M14 36H50C49 45 41 51 32 51C23 51 15 45 14 36Z" fill="#b45309" />
          <ellipse cx="32" cy="36" rx="18" ry="3.5" fill="#fbbf24" />
        </>
      )}

      {motif === 'kite_sun' && (
        <>
          <circle cx="24" cy="24" r="9" fill="#f59e0b" />
          <path d="M24 10V13M24 35V38M10 24H13M35 24H38" stroke="#ea580c" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="40,18 53,28 40,42 29,28" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
          <line x1="40" y1="18" x2="40" y2="42" stroke="#fef08a" strokeWidth="1.5" />
          <line x1="29" y1="28" x2="53" y2="28" stroke="#fef08a" strokeWidth="1.5" />
          <path d="M40 42L37 49H43L40 42Z" fill="#f59e0b" />
        </>
      )}

      {motif === 'trishul' && (
        <>
          <circle cx="32" cy="32" r="26" fill="#1e1b4b" />
          <path d="M32 12V52" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M21 17C21 26 25 30 32 30C39 30 43 26 43 17" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M36 16A7 7 0 0 0 46 23A5.5 5.5 0 0 1 36 16Z" fill="#fde047" />
          <rect x="26" y="34" width="12" height="5" rx="2" fill="#f97316" />
        </>
      )}

      {motif === 'holi' && (
        <>
          <circle cx="24" cy="24" r="10" fill="#ec4899" opacity="0.88" />
          <circle cx="40" cy="25" r="9" fill="#8b5cf6" opacity="0.85" />
          <circle cx="26" cy="40" r="9" fill="#10b981" opacity="0.85" />
          <circle cx="39" cy="40" r="8" fill="#f59e0b" opacity="0.9" />
          <circle cx="32" cy="32" r="6" fill="#ffffff" opacity="0.7" />
        </>
      )}

      {motif === 'kalash' && (
        <>
          <path d="M20 26C17 20 21 15 26 19M44 26C47 20 43 15 38 19M32 21V13" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="22" r="7" fill="#92400e" />
          <path d="M23 28H41L43 32C46 37 45 49 32 50C19 49 18 37 21 32L23 28Z" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
          <path d="M25 38H39" stroke="#fef08a" strokeWidth="2" />
        </>
      )}

      {motif === 'ganesha' && (
        <>
          <path d="M22 22C15 22 14 34 21 36" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
          <path d="M42 22C49 22 50 34 43 36" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="29" r="11" fill="#fb923c" stroke="#c2410c" strokeWidth="1.5" />
          <path d="M32 29C32 37 31 44 37 45" stroke="#c2410c" strokeWidth="4" strokeLinecap="round" />
          <path d="M26 18L32 11L38 18Z" fill="#f59e0b" />
          <line x1="32" y1="21" x2="32" y2="25" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {motif === 'flute' && (
        <>
          <ellipse cx="38" cy="23" rx="11" ry="13" transform="rotate(20 38 23)" fill="#0284c7" />
          <ellipse cx="38" cy="23" rx="6" ry="8" transform="rotate(20 38 23)" fill="#10b981" />
          <circle cx="38" cy="23" r="3" fill="#1e1b4b" />
          <rect x="13" y="37" width="38" height="6" rx="3" transform="rotate(-18 32 40)" fill="#b45309" />
          <circle cx="24" cy="42" r="1.3" fill="#fef08a" />
          <circle cx="30" cy="40" r="1.3" fill="#fef08a" />
          <circle cx="36" cy="38" r="1.3" fill="#fef08a" />
        </>
      )}

      {motif === 'dhanush' && (
        <>
          <path d="M22 14C39 20 39 44 22 50" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <line x1="22" y1="14" x2="22" y2="50" stroke="#78716c" strokeWidth="1.5" />
          <line x1="16" y1="32" x2="48" y2="32" stroke="#dc2626" strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="50,32 43,28 43,36" fill="#dc2626" />
        </>
      )}

      {motif === 'hanuman' && (
        <>
          <line x1="32" y1="14" x2="32" y2="49" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="43" r="10" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          <path d="M26 21H38M29 17H35" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}

      {motif === 'rakhi' && (
        <>
          <line x1="10" y1="32" x2="54" y2="32" stroke="#e11d48" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="12" fill="#f43f5e" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="6" fill="#fde047" />
          <circle cx="32" cy="32" r="2.5" fill="#e11d48" />
        </>
      )}

      {motif === 'om' && (
        <>
          <circle cx="32" cy="32" r="26" fill="#431407" />
          <text
            x="32"
            y="42"
            textAnchor="middle"
            fontSize="30"
            fontWeight="bold"
            fill="#fbbf24"
            fontFamily="serif"
          >
            ॐ
          </text>
        </>
      )}

      {motif === 'tricolor' && (
        <>
          <clipPath id="tri-clip">
            <circle cx="32" cy="32" r="27" />
          </clipPath>
          <g clipPath="url(#tri-clip)">
            <rect x="4" y="4" width="56" height="19" fill="#f97316" />
            <rect x="4" y="23" width="56" height="18" fill="#ffffff" />
            <rect x="4" y="41" width="56" height="19" fill="#16a34a" />
            <circle cx="32" cy="32" r="6.5" stroke="#1d4ed8" strokeWidth="1.8" fill="none" />
            <circle cx="32" cy="32" r="1.5" fill="#1d4ed8" />
          </g>
        </>
      )}

      {motif === 'newyear' && (
        <>
          <circle cx="32" cy="32" r="26" fill="#1e1b4b" />
          <path d="M32 13L35.5 24.5L47 28L35.5 31.5L32 43L28.5 31.5L17 28L28.5 24.5Z" fill="#fde047" />
          <circle cx="46" cy="18" r="2.5" fill="#34d399" />
          <circle cx="19" cy="44" r="2.5" fill="#f472b6" />
        </>
      )}
    </svg>
  );
}

export function Festivals2027Modal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [query, setQuery] = useState('');

  if (!open) return null;

  const now = new Date();
  const todayList = getFestivalsForDate(now);
  const todayIds = new Set(todayList.map((f) => f.id));

  const filtered = INDIAN_FESTIVALS_2027.filter((f) => {
    const matchMonth = selectedMonth === 'All' || f.month === selectedMonth;
    if (!matchMonth) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.gregDate.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q) ||
      f.hinduMonth.toLowerCase().includes(q)
    );
  });

  const activeBanner = todayList[0] ?? getNextFestival(now) ?? INDIAN_FESTIVALS_2027[0];

  return (
    <div className="fixed inset-0 z-[95] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden text-left">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-amber-950 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {activeBanner && <FestivalSvgEmblem motif={activeBanner.motif} size={40} className="shrink-0" />}
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 shrink-0" />
                Drik Panchang • 2027 Indian Festivals List ({INDIAN_FESTIVALS_2027.length})
              </div>
              <h2 className="text-base font-bold !text-white truncate">
                2027 Indian Festivals &amp; Observances
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={DRIKPANCHANG_2027_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-amber-200 transition-colors"
            >
              Source
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/15 text-white"
              aria-label="Close 2027 festivals list"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 pt-3 pb-2.5 border-b border-slate-200 bg-slate-50 space-y-2.5">
          {todayList.length > 0 && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 flex items-center gap-3">
              <FestivalSvgEmblem motif={todayList[0].motif} size={38} className="shrink-0" />
              <div className="min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider">
                  Today&apos;s Festival
                </span>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5 truncate">
                  {todayList.map((t) => t.name).join(' • ')}
                </div>
                <div className="text-[11px] text-amber-900 font-medium truncate">
                  {todayList[0].gregDate} • {todayList[0].hinduMonth}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search festival, month, category (e.g. Diwali, Ugadi, Hindu)..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none"
              />
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1 shrink-0 px-1">
              <ListFilter className="w-3.5 h-3.5 text-indigo-600" />
              Showing <strong className="text-slate-800">{filtered.length}</strong> of {INDIAN_FESTIVALS_2027.length}
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setSelectedMonth('All')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                selectedMonth === 'All'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              All ({INDIAN_FESTIVALS_2027.length})
            </button>
            {FESTIVAL_MONTHS_2027.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMonth(m)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  selectedMonth === m
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {m.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              No festivals match your search filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filtered.map((f) => {
                const current = todayIds.has(f.id);
                return (
                  <div
                    key={f.id}
                    className={`p-3 rounded-xl border flex items-center gap-3 ${
                      current
                        ? 'border-amber-400 bg-amber-50/80'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <FestivalSvgEmblem motif={f.motif} size={34} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="text-xs font-bold text-slate-900 truncate">{f.name}</div>
                        <span className="shrink-0 px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-[9px] font-bold text-indigo-700 uppercase">
                          {f.category}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-indigo-700 truncate">
                        {f.gregDate}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{f.hinduMonth}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function FestivalBadgeButton({ compact = false }: { compact?: boolean }) {
  const [todayFestival, setTodayFestival] = useState<FestivalInfo | null>(null);
  const [nextFestival, setNextFestival] = useState<FestivalInfo | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const syncFestivals = () => {
      const now = new Date();
      setTodayFestival(getFestivalForDate(now));
      setNextFestival(getNextFestival(now));
    };
    syncFestivals();
    const timer = setInterval(syncFestivals, 60000);
    return () => clearInterval(timer);
  }, []);

  const active = todayFestival ?? nextFestival;
  if (!active) return null;

  const isToday = Boolean(todayFestival);
  const displayDate = new Date(`${active.date}T00:00:00+05:30`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`group inline-flex items-center gap-2 rounded-full border transition-all cursor-pointer ${
          isToday
            ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-400/50 text-amber-100 hover:from-amber-500/30 hover:to-orange-500/30'
            : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/15'
        } ${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'}`}
        title="View 2027 Indian Festivals List (Drik Panchang)"
      >
        <FestivalSvgEmblem motif={active.motif} size={compact ? 20 : 24} className="shrink-0" />
        <span className="truncate max-w-[200px] font-semibold">
          {isToday ? active.greeting : `${active.name} • ${displayDate}`}
        </span>
      </button>

      <Festivals2027Modal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
