'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { IndianRupee, RefreshCw, Store, ChevronDown, ChevronUp, Boxes } from 'lucide-react';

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

      {/* Per-Shop Live Stock Cards */}
      {!collapsed && (
        <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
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
      )}
    </section>
  );
}
