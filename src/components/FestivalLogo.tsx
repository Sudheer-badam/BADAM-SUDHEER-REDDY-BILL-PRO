'use client';

import React, { useEffect, useState } from 'react';
import {
  DRIKPANCHANG_2027_URL,
  DRIKPANCHANG_HINDU_2027_URL,
  FESTIVAL_MONTHS_2027,
  FestivalInfo,
  INDIAN_FESTIVALS_2027,
  getFestivalsForDate,
} from '@/lib/hindu-festivals';
import { ExternalLink, ListFilter, Search, Sparkles, X } from 'lucide-react';

export function OwnerFestivalAvatar({
  className = 'w-12 h-12 rounded-full object-cover',
  alt = 'Badam Sudheer Reddy',
  showFestivalName = false,
  nameClassName = 'text-[11px] font-semibold text-amber-300 leading-tight text-center',
}: {
  className?: string;
  alt?: string;
  showFestivalName?: boolean;
  nameClassName?: string;
}) {
  const [todayFestivals, setTodayFestivals] = useState<FestivalInfo[]>([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const list = getFestivalsForDate(new Date());
      setTodayFestivals(list);
      list.forEach((f) => {
        const preload = new window.Image();
        preload.src = f.imageUrl;
      });
    };
    sync();
    const dayTimer = setInterval(sync, 60000);
    return () => clearInterval(dayTimer);
  }, []);

  useEffect(() => {
    if (todayFestivals.length === 0) {
      setSlotIndex(0);
      return;
    }
    const cycleTimer = setInterval(() => {
      setSlotIndex((prev) => (prev + 1) % (todayFestivals.length * 2));
    }, 3000);
    return () => clearInterval(cycleTimer);
  }, [todayFestivals.length]);

  const showFestival = todayFestivals.length > 0 && slotIndex % 2 === 1;
  const activeFestival = showFestival
    ? todayFestivals[Math.floor(slotIndex / 2) % todayFestivals.length]
    : null;
  const currentCycleFestival =
    todayFestivals.length > 0
      ? todayFestivals[Math.floor(slotIndex / 2) % todayFestivals.length]
      : null;

  const wrapperClass = className
    .replace(/\bobject-(cover|contain)\b/g, '')
    .trim();

  const avatarSpan = (
    <span
      title={activeFestival ? `${activeFestival.name} • ${activeFestival.hinduMonth}` : alt}
      className={`inline-block shrink-0 overflow-hidden ${wrapperClass}`}
    >
      <span className="relative flex items-center justify-center w-full h-full rounded-full overflow-hidden bg-slate-950">
        {activeFestival ? (
          <>
            <img
              src={activeFestival.imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-sm scale-125 opacity-75"
            />
            <img
              src={activeFestival.imageUrl}
              alt={activeFestival.name}
              className="relative z-10 w-[84%] h-[84%] object-contain"
            />
          </>
        ) : (
          <img
            src="/owner-avatar.jpg"
            alt={alt}
            className="w-full h-full object-cover rounded-full"
          />
        )}
      </span>
    </span>
  );

  if (!showFestivalName) {
    return avatarSpan;
  }

  return (
    <>
      <div className="inline-flex flex-col items-center gap-1.5">
        {avatarSpan}
        {currentCycleFestival && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`hover:underline cursor-pointer ${nameClassName}`}
            title="View 2027 Festivals List"
          >
            {currentCycleFestival.name}
          </button>
        )}
      </div>
      <Festivals2027Modal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

export function FestivalImage({
  festival,
  size = 36,
  rounded = 'lg',
  className = '',
}: {
  festival: FestivalInfo;
  size?: number;
  rounded?: 'lg' | 'full';
  className?: string;
}) {
  const dims =
    rounded === 'full'
      ? { width: size, height: size }
      : { width: Math.round(size * 1.45), height: size };

  if (rounded === 'full') {
    return (
      <span
        style={dims}
        className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden rounded-full border border-white/30 shadow-xs bg-slate-950 ${className}`}
      >
        <img
          src={festival.imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-sm scale-125 opacity-75"
        />
        <img
          src={festival.imageUrl}
          alt={festival.name}
          className="relative z-10 w-[84%] h-[84%] object-contain"
          loading="lazy"
        />
      </span>
    );
  }

  return (
    <img
      src={festival.imageUrl}
      alt={festival.name}
      style={dims}
      className={`object-contain shrink-0 border border-white/30 shadow-xs bg-slate-950 rounded-md ${className}`}
      loading="lazy"
    />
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

  const bannerFestival = todayList[0] ?? INDIAN_FESTIVALS_2027[0];

  return (
    <div className="fixed inset-0 z-[95] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden text-left">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-amber-950 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {bannerFestival && <FestivalImage festival={bannerFestival} size={40} />}
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 shrink-0" />
                Drik Panchang • 2027 India Festivals ({INDIAN_FESTIVALS_2027.length})
              </div>
              <h2 className="text-base font-bold !text-white truncate">
                2027 Indian &amp; Hindu Festivals List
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
              Indian List
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={DRIKPANCHANG_HINDU_2027_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-emerald-200 transition-colors"
            >
              Hindu List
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
              <FestivalImage festival={todayList[0]} size={42} />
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
                placeholder="Search festival, date, or category (e.g. Sankranti, Ekadashi, Diwali)..."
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
                    className={`p-2.5 rounded-xl border flex items-center gap-3 ${
                      current
                        ? 'border-amber-400 bg-amber-50/80'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <FestivalImage festival={f} size={42} />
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
  const [todayFestivals, setTodayFestivals] = useState<FestivalInfo[]>([]);
  const [mounted, setMounted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const syncFestivals = () => {
      setTodayFestivals(getFestivalsForDate(new Date()));
      setMounted(true);
    };
    syncFestivals();
    const timer = setInterval(syncFestivals, 60000);
    return () => clearInterval(timer);
  }, []);

  if (!mounted) return null;

  const primary = todayFestivals[0] ?? null;

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`group inline-flex items-center gap-2 rounded-full border transition-all cursor-pointer ${
          primary
            ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-400/50 text-amber-100 hover:from-amber-500/30 hover:to-orange-500/30'
            : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/15'
        } ${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'}`}
        title="View Today's Festival & 2027 India Festivals List"
      >
        {primary ? (
          <>
            <FestivalImage festival={primary} size={compact ? 18 : 22} rounded="full" />
            <span className="truncate max-w-[210px] font-semibold">
              {todayFestivals.length > 1
                ? `${primary.name} (+${todayFestivals.length - 1})`
                : primary.name}
            </span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="font-semibold">2027 Festivals</span>
          </>
        )}
      </button>

      <Festivals2027Modal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
