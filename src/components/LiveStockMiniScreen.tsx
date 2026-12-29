'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { IndianRupee, RefreshCw, Store, ChevronDown, ChevronUp, Boxes } from 'lucide-react';
import { FestivalBadgeButton } from '@/components/FestivalLogo';

export const STOCK_UPDATED_EVENT = 'billpro-stock-updated';

export function notifyStockChanged() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(STOCK_UPDATED_EVENT));
  try {
    const bc = new BroadcastChannel('billpro-stock-sync');
    bc.postMessage({ type: STOCK_UPDATED_EVENT });
    bc.close();
  } catch {
    // ignore BroadcastChannel unsupported errors
  }
}

interface ShopStockSummary {
  shopId: string;
  shopName: string;
  productCount: number;
  totalUnits: number;
  totalStockPrice: number;
}

interface StockSummaryResponse {
  shops: ShopStockSummary[];
  grandTotalStockPrice: number;
  grandTotalUnits: number;
  updatedAt: string;
}

interface IstClockParts {
  dateChars: string; // e.g. "27-12-2026"
  dayNumChars: string; // e.g. "07"
  weekdayLabel: string; // e.g. "SUN"
  timeChars: string; // e.g. "03:42:18"
  ampm: string; // "AM" | "PM"
}

const WEEKDAY_MAP: Record<string, string> = {
  Mon: '01',
  Tue: '02',
  Wed: '03',
  Thu: '04',
  Fri: '05',
  Sat: '06',
  Sun: '07',
};

function getIstClockParts(now: Date): IstClockParts {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const parts = formatter.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '';

  const weekday = get('weekday');
  const day = get('day').padStart(2, '0');
  const month = get('month').padStart(2, '0');
  const year = get('year');
  const hour = get('hour').padStart(2, '0');
  const minute = get('minute').padStart(2, '0');
  const second = get('second').padStart(2, '0');
  const dayPeriod = (get('dayPeriod') || '').toUpperCase();

  return {
    dateChars: `${day}-${month}-${year}`,
    dayNumChars: WEEKDAY_MAP[weekday] || '01',
    weekdayLabel: weekday.toUpperCase(),
    timeChars: `${hour}:${minute}:${second}`,
    ampm: dayPeriod,
  };
}

function FlipBoardStrip({
  text,
  compact = false,
}: {
  text: string;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-[2px] rounded-md border-[1.5px] border-slate-300/85 bg-zinc-900 p-[3px] shadow-inner">
      {text.split('').map((ch, idx) => {
        const isSep = ch === '-' || ch === ':' || ch === '/';
        return (
          <div
            key={idx}
            className={`relative flex items-center justify-center rounded-[3px] border border-black bg-gradient-to-b from-zinc-700 via-zinc-900 to-black shadow-inner overflow-hidden ${
              isSep
                ? compact
                  ? 'w-[10px] h-[22px]'
                  : 'w-[11px] h-[26px]'
                : compact
                ? 'w-[17px] h-[22px]'
                : 'w-[20px] h-[26px]'
            }`}
          >
            <span
              key={`${idx}-${ch}`}
              className={`animate-split-flap font-mono font-black leading-none text-yellow-400 drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)] ${
                compact ? 'text-[13px]' : 'text-[15px]'
              }`}
            >
              {ch}
            </span>
            <span className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-black/75" />
          </div>
        );
      })}
    </div>
  );
}

function formatInr(value: number): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function LiveStockMiniScreen() {
  const [data, setData] = useState<StockSummaryResponse | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [istClock, setIstClock] = useState<IstClockParts | null>(null);

  const loadSummary = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await fetch('/api/shops/stock-summary', { cache: 'no-store' });
      if (!res.ok) return;
      const json: StockSummaryResponse = await res.json();
      setData(json);
    } catch {
      // ignore transient poll error
    } finally {
      if (manual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadSummary();
      }
    }, 10000);

    const onImmediateUpdate = () => loadSummary();
    window.addEventListener(STOCK_UPDATED_EVENT, onImmediateUpdate);
    window.addEventListener('focus', onImmediateUpdate);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('billpro-stock-sync');
      bc.onmessage = (ev) => {
        if (ev?.data?.type === STOCK_UPDATED_EVENT) {
          loadSummary();
        }
      };
    } catch {
      // ignore
    }

    return () => {
      clearInterval(interval);
      window.removeEventListener(STOCK_UPDATED_EVENT, onImmediateUpdate);
      window.removeEventListener('focus', onImmediateUpdate);
      bc?.close();
    };
  }, [loadSummary]);

  useEffect(() => {
    setIstClock(getIstClockParts(new Date()));
    const clockTimer = setInterval(() => {
      setIstClock(getIstClockParts(new Date()));
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  if (!data || data.shops.length === 0) {
    return null;
  }

  const updatedTime = new Date(data.updatedAt).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <section
      aria-label="Live Shop Stock Price Monitor"
      className="mb-3 rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950 to-blue-950 text-white border border-indigo-400/30 shadow-md overflow-hidden print:hidden"
    >
      {/* Top Bar */}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
          <span className="text-xs font-bold tracking-wide uppercase text-slate-200 flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
            Every Shop Total Stock Price
          </span>
          <span className="text-[11px] font-mono text-slate-300 bg-white/10 px-2 py-0.5 rounded-md">
            All Shops: <strong className="text-emerald-300">₹{formatInr(data.grandTotalStockPrice)}</strong> • {data.grandTotalUnits} units
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-300">
          <FestivalBadgeButton compact />
          <span className="hidden sm:inline font-mono">Updated {updatedTime}</span>
          <button
            type="button"
            onClick={() => loadSummary(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium"
            title="Refresh stock prices now"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            aria-label={collapsed ? 'Expand mini screen' : 'Minimize mini screen'}
          >
            {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Per-Shop Live Stock Cards (Left) + Live IST Split-Flap Clock & Date (Right) */}
      {!collapsed && (
        <div className="px-4 py-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {data.shops.map((shop) => (
              <Link
                key={shop.shopId}
                href={`/inventory?shopId=${shop.shopId}`}
                className="rounded-xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/15 px-3.5 py-2.5 transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white truncate">
                    <Store className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span className="truncate">{shop.shopName}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 flex items-center gap-1.5 mt-0.5">
                    <Boxes className="w-3 h-3 text-indigo-300 shrink-0" />
                    <span>
                      {shop.productCount} items • {shop.totalUnits} units
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Stock Value</div>
                  <div className="text-sm font-extrabold text-emerald-300 font-mono">
                    ₹{formatInr(shop.totalStockPrice)}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {istClock && (
            <div className="shrink-0 rounded-xl bg-black/40 border border-white/15 px-3 py-2 flex flex-col items-start lg:items-end justify-center gap-1.5">
              {/* Row 1: Date & Day in Moving Mechanical Number Tiles */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Date
                </span>
                <FlipBoardStrip text={istClock.dateChars} compact />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Day
                </span>
                <FlipBoardStrip text={istClock.dayNumChars} compact />
                <span className="px-1.5 py-0.5 rounded bg-yellow-400/15 border border-yellow-400/40 text-[10px] font-bold tracking-wider text-yellow-300">
                  {istClock.weekdayLabel}
                </span>
              </div>

              {/* Row 2: Live IST Time in Moving Mechanical Number Tiles */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  IST
                </span>
                <FlipBoardStrip text={istClock.timeChars} />
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold tracking-wider text-emerald-300">
                  {istClock.ampm}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
