'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Store,
  PlusCircle,
  Users,
  Package,
  Boxes,
  Receipt,
  History,
  BarChart3,
  Settings,
  FileText,
  LogOut,
  Lock,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { getAuth, signOut } from 'firebase/auth';
import { firebaseApp } from '@/lib/firebase';
import { usePortalSecurity } from '@/components/PortalSecurityGate';
import { LiveStockMiniScreen } from '@/components/LiveStockMiniScreen';
import { TermsModalTrigger } from '@/components/TermsContent';
import { FestivalImage } from '@/components/FestivalLogo';
import { FestivalInfo, getFestivalForDate } from '@/lib/hindu-festivals';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, activeBg: 'from-emerald-600 to-teal-600', iconColor: 'text-emerald-400' },
  { label: 'My Shops', href: '/shops', icon: Store, activeBg: 'from-blue-600 to-indigo-600', iconColor: 'text-blue-400' },
  { label: 'Add New Shop', href: '/shops/new', icon: PlusCircle, activeBg: 'from-violet-600 to-purple-600', iconColor: 'text-violet-400' },
  { label: 'Customers', href: '/customers', icon: Users, activeBg: 'from-cyan-600 to-sky-600', iconColor: 'text-cyan-400' },
  { label: 'Products', href: '/products', icon: Package, activeBg: 'from-amber-600 to-orange-600', iconColor: 'text-amber-400' },
  { label: 'Inventory', href: '/inventory', icon: Boxes, activeBg: 'from-indigo-600 to-blue-600', iconColor: 'text-indigo-400' },
  { label: 'Generate Receipt', href: '/billing', icon: Receipt, activeBg: 'from-rose-600 to-pink-600', iconColor: 'text-rose-400' },
  { label: 'Receipt History', href: '/receipts', icon: History, activeBg: 'from-teal-600 to-emerald-600', iconColor: 'text-teal-400' },
  { label: 'Reports', href: '/reports', icon: BarChart3, activeBg: 'from-purple-600 to-fuchsia-600', iconColor: 'text-purple-400' },
  { label: 'Settings', href: '/settings', icon: Settings, activeBg: 'from-slate-600 to-zinc-600', iconColor: 'text-slate-400' },
  { label: 'Terms & Conditions', href: '/terms', icon: FileText, activeBg: 'from-blue-600 to-cyan-600', iconColor: 'text-sky-400' },
];

export function AppShell({
  children,
  userName,
}: {
  children: React.ReactNode;
  userName?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [todayFestival, setTodayFestival] = useState<FestivalInfo | null>(null);
  const { lockStatus, lockPortalNow } = usePortalSecurity();

  React.useEffect(() => {
    const sync = () => setTodayFestival(getFestivalForDate(new Date()));
    sync();
    const timer = setInterval(sync, 60000);
    return () => clearInterval(timer);
  }, []);

  async function handleLockPortal() {
    setMobileOpen(false);
    await lockPortalNow();
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    await signOut(getAuth(firebaseApp)).catch(() => undefined);
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden bg-gradient-to-r from-slate-950 via-indigo-950 to-blue-950 text-white px-4 py-3 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2.5 font-bold text-sm">
          <img src="/owner-avatar.jpg" alt="Owner" className="w-7 h-7 rounded-full object-cover border border-white/30" />
          <span>BADAM SUDHEER REDDY BILL PRO</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg hover:bg-slate-800"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:flex md:flex-col md:w-72 md:sticky md:top-0 md:h-screen overflow-y-auto md:rounded-r-3xl border-r-2 border-indigo-400/25 shadow-xl bg-gradient-to-b from-slate-950 via-indigo-950 to-blue-950 text-slate-100 shrink-0 print:hidden`}
      >
        <div className="hidden md:flex items-center gap-3.5 px-5 py-6 border-b border-white/10 bg-white/[0.03]">
          <div className="relative shrink-0">
            <img
              src="/owner-avatar.jpg"
              alt="Badam Sudheer Reddy"
              className="w-12 h-12 rounded-full object-cover border-2 border-emerald-400/60 shadow-md"
            />
            {todayFestival && (
              <div
                className="absolute -bottom-1 -right-1 rounded-full shadow-md ring-2 ring-slate-950"
                title={todayFestival.greeting}
              >
                <FestivalImage festival={todayFestival} size={22} rounded="full" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-sm tracking-wide text-white leading-snug">
              BADAM SUDHEER REDDY
            </div>
            <div className="text-xs font-semibold text-emerald-300 tracking-wider uppercase mt-0.5">
              BILL PRO • Multi-Shop
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/') && item.href !== '/shops');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[15px] font-medium transition-all ${
                  active
                    ? `bg-gradient-to-r ${item.activeBg} text-white shadow-md`
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : item.iconColor}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 pb-14 md:pb-14 border-t border-white/10 space-y-2">
          {(userName || lockStatus?.email) && (
            <div className="px-3.5 py-2 text-xs text-slate-300 bg-white/5 rounded-2xl text-center space-y-1">
              <div className="truncate">
                Signed in as{' '}
                <span className="text-white font-semibold">
                  {userName || lockStatus?.name || lockStatus?.email}
                </span>
              </div>
              {lockStatus?.email && (
                <div className="text-[11px] font-mono text-slate-400 truncate">
                  {lockStatus.email}
                </div>
              )}
              {lockStatus?.isAdmin && (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <ShieldCheck className="w-3 h-3" />
                  Main Admin Controller
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={handleLockPortal}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2 rounded-full text-sm font-semibold bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
          >
            <Lock className="w-4 h-4" />
            <span>Lock Portal</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-semibold bg-rose-600/20 border border-rose-500/40 text-rose-200 hover:bg-rose-600 hover:text-white transition-all shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between p-2 sm:p-4 md:p-6 print:p-0">
        <LiveStockMiniScreen />
        <main className="flex-1 p-4 md:p-7 rounded-2xl border border-slate-300/80 bg-white/50 shadow-sm print:p-0 print:border-0 print:shadow-none print:bg-white">
          {children}
        </main>
        <footer className="mt-3 px-4 md:px-6 py-3 rounded-xl border border-slate-300/80 bg-white/80 text-center text-xs text-slate-600 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 print:hidden">
          <span>
            &copy; 2027 <span className="font-semibold text-slate-800">Badam Sudheer Reddy Bill Pro</span>. All rights reserved.
          </span>
          <span className="text-slate-300">•</span>
          <TermsModalTrigger
            label="Terms & Conditions"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
          />
        </footer>
      </div>
    </div>
  );
}
