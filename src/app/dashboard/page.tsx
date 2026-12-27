'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { STOCK_UPDATED_EVENT } from '@/components/LiveStockMiniScreen';
import {
  Store,
  PlusCircle,
  Receipt,
  IndianRupee,
  Package,
  AlertTriangle,
  Users,
  Boxes,
  ArrowRight,
  Loader2,
} from 'lucide-react';

interface DashboardData {
  user: { id: string; name: string; email: string; phone?: string | null };
  stats: {
    totalShops: number;
    totalReceipts: number;
    todaySales: number;
    totalProducts: number;
    totalStockValue?: number;
    lowStockCount: number;
  };
  shops: Array<{
    id: string;
    name: string;
    ownerName: string;
    logoUrl?: string | null;
    district: string;
    state: string;
    phone: string;
    stockValue?: number;
    totalUnits?: number;
    _count: { products: number; customers: number; receipts: number };
  }>;
  recentReceipts: Array<{
    id: string;
    formattedNumber: string;
    grandTotal: number;
    createdAt: string;
    shop: { id: string; name: string };
    customer: { fullName: string; mobile: string };
  }>;
  lowStockProducts: Array<{
    id: string;
    name: string;
    brand: string;
    sku: string;
    shopName: string;
    quantity: number;
    minStockAlert: number;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = () => {
      fetch('/api/dashboard')
        .then((res) => {
          if (res.status === 401) {
            router.push('/login');
            return null;
          }
          return res.json();
        })
        .then((d) => {
          if (d) setData(d);
        })
        .finally(() => setLoading(false));
    };
    loadDashboard();
    window.addEventListener(STOCK_UPDATED_EVENT, loadDashboard);
    return () => window.removeEventListener(STOCK_UPDATED_EVENT, loadDashboard);
  }, [router]);

  if (loading || !data) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell userName={data.user.name}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Owner Profile */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome, {data.user.name}</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {data.user.email} {data.user.phone ? `• ${data.user.phone}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/billing"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-colors"
            >
              <Receipt className="w-4 h-4" />
              Generate Receipt
            </Link>
            <Link
              href="/shops/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-medium transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Add New Shop
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard icon={Store} label="Registered Shops" value={String(data.stats.totalShops)} color="blue" />
          <StatCard icon={Receipt} label="Total Receipts" value={String(data.stats.totalReceipts)} color="emerald" />
          <StatCard
            icon={IndianRupee}
            label="Today's Sales"
            value={`₹${data.stats.todaySales.toFixed(2)}`}
            color="indigo"
          />
          <StatCard icon={Package} label="Total Products" value={String(data.stats.totalProducts)} color="amber" />
          <StatCard
            icon={IndianRupee}
            label="Total Stock Value"
            value={`₹${(data.stats.totalStockValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            color="emerald"
          />
          <StatCard
            icon={AlertTriangle}
            label="Low-Stock Alerts"
            value={String(data.stats.lowStockCount)}
            color="rose"
          />
        </div>

        {/* Quick Access */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <QuickLink href="/shops" icon={Store} label="Manage Shops" />
          <QuickLink href="/customers" icon={Users} label="Customers" />
          <QuickLink href="/inventory" icon={Boxes} label="Inventory" />
          <QuickLink href="/receipts" icon={Receipt} label="Receipt History" />
        </div>

        {/* Shops & Recent Receipts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Registered Shops */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">Your Registered Shops</h2>
              <Link href="/shops" className="text-xs text-emerald-600 font-medium hover:underline">
                View all
              </Link>
            </div>
            {data.shops.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">
                No shops registered yet.{' '}
                <Link href="/shops/new" className="text-emerald-600 font-medium underline">
                  Add your first shop
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {data.shops.map((shop) => (
                  <Link
                    key={shop.id}
                    href={`/shops/${shop.id}`}
                    className="block p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {shop.logoUrl ? (
                          <img
                            src={shop.logoUrl}
                            alt={shop.name}
                            className="w-11 h-11 rounded-xl object-contain border border-slate-200 bg-slate-50 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                            <Store className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">{shop.name}</div>
                          <div className="text-xs text-slate-500 truncate">
                            {shop.district}, {shop.state} • {shop.phone}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>{shop._count.products} Products</span>
                      <span>{shop._count.customers} Customers</span>
                      <span>{shop._count.receipts} Receipts</span>
                      <span className="font-semibold text-emerald-700">
                        Stock Price: ₹{(shop.stockValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Receipts */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">Recent Receipts</h2>
              <Link href="/receipts" className="text-xs text-emerald-600 font-medium hover:underline">
                Search all
              </Link>
            </div>
            {data.recentReceipts.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">No receipts generated yet.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentReceipts.map((r) => (
                  <Link
                    key={r.id}
                    href={`/receipts/${r.id}`}
                    className="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg transition-colors"
                  >
                    <div>
                      <div className="font-medium text-sm text-slate-900">
                        #{r.formattedNumber} • {r.customer.fullName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {r.shop.name} • {new Date(r.createdAt).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                    <div className="font-semibold text-sm text-emerald-700">₹{r.grandTotal.toFixed(2)}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Products */}
        {data.lowStockProducts.length > 0 && (
          <div className="bg-white rounded-2xl border border-rose-200 shadow-sm p-5">
            <h2 className="font-semibold text-rose-800 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Low-Stock & Out-of-Stock Products
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 border-b">
                  <tr>
                    <th className="py-2">Shop</th>
                    <th className="py-2">Product</th>
                    <th className="py-2">SKU</th>
                    <th className="py-2">Available</th>
                    <th className="py-2">Min Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.lowStockProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 font-medium text-slate-700">{p.shopName}</td>
                      <td className="py-2">
                        {p.brand} {p.name}
                      </td>
                      <td className="py-2 text-slate-500">{p.sku}</td>
                      <td className="py-2 font-semibold text-rose-600">{p.quantity}</td>
                      <td className="py-2 text-slate-500">{p.minStockAlert}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: 'blue' | 'emerald' | 'indigo' | 'amber' | 'rose';
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  };
  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-slate-500 truncate">{label}</div>
        <div className="text-lg font-bold text-slate-900 truncate">{value}</div>
      </div>
    </div>
  );
}

function QuickLink({ href, icon: Icon, label }: { href: string; icon: React.ElementType; label: string }) {
  return (
    <Link
      href={href}
      className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-sm transition-all flex items-center gap-2.5 text-sm font-medium text-slate-700"
    >
      <Icon className="w-4 h-4 text-emerald-600" />
      <span>{label}</span>
    </Link>
  );
}
