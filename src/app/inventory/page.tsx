'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppShell } from '@/components/AppShell';
import { notifyStockChanged } from '@/components/LiveStockMiniScreen';
import { Loader2, ArrowUpCircle, ArrowDownCircle, RefreshCw } from 'lucide-react';

interface Shop {
  id: string;
  name: string;
}

interface Product {
  id: string;
  brand: string;
  name: string;
  sku: string;
  sellingPrice: number;
  minStockAlert: number;
  inventory?: { quantity: number } | null;
}

interface Movement {
  id: string;
  type: string;
  quantityChange: number;
  previousQty: number;
  newQty: number;
  reason: string;
  createdAt: string;
  product: { name: string; brand: string; sku: string };
}

export default function InventoryPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [shopId, setShopId] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [adjustType, setAdjustType] = useState<'IN' | 'OUT' | 'ADJUSTMENT'>('IN');
  const [adjustQty, setAdjustQty] = useState(10);
  const [adjustReason, setAdjustReason] = useState('New stock arrival');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const requestedShopId =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('shopId') || ''
        : '';
    fetch('/api/shops')
      .then((r) => r.json())
      .then((d) => {
        const list: Shop[] = d.shops || [];
        setShops(list);
        if (list.length > 0) {
          const matched = list.find((s) => s.id === requestedShopId);
          setShopId(matched ? matched.id : list[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const fetchData = useCallback(async () => {
    if (!shopId) return;
    const [pRes, mRes] = await Promise.all([
      fetch(`/api/products?shopId=${shopId}`),
      fetch(`/api/inventory/movements?shopId=${shopId}`),
    ]);
    const pData = await pRes.json();
    const mData = await mRes.json();
    setProducts(pData.products || []);
    setMovements(mData.movements || []);
  }, [shopId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustingProduct) return;
    setSaving(true);
    try {
      const res = await fetch('/api/inventory/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId,
          productId: adjustingProduct.id,
          type: adjustType,
          quantity: adjustQty,
          reason: adjustReason,
        }),
      });
      if (res.ok) {
        setAdjustingProduct(null);
        fetchData();
        notifyStockChanged();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Inventory & Stock Movements</h1>
            <p className="text-sm text-slate-500">Monitor stock levels, add arriving stock, and view audit history.</p>
          </div>
          <select
            value={shopId}
            onChange={(e) => setShopId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
          >
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Adjust Modal */}
        {adjustingProduct && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <form onSubmit={handleAdjust} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
              <h3 className="font-bold text-slate-900">
                Update Stock: {adjustingProduct.brand} {adjustingProduct.name}
              </h3>
              <p className="text-xs text-slate-500">
                Current Available: {adjustingProduct.inventory?.quantity ?? 0} units
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Action Type</label>
                <select
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value as 'IN' | 'OUT' | 'ADJUSTMENT')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="IN">Stock In (Add arriving stock)</option>
                  <option value="OUT">Stock Out (Remove damaged/lost)</option>
                  <option value="ADJUSTMENT">Set Exact Quantity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Reason</label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustingProduct(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Current Stock */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-900">
            Product-Wise Stock
          </div>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Available</th>
                    <th className="px-4 py-3">Stock Value</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => {
                    const qty = p.inventory?.quantity ?? 0;
                    const rowValue = qty * Number(p.sellingPrice || 0);
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {p.brand} {p.name}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.sku}</td>
                        <td className="px-4 py-3 font-bold text-slate-900">{qty}</td>
                        <td className="px-4 py-3 font-semibold text-emerald-700 font-mono">
                          ₹{rowValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3">
                          {qty === 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                              Out of Stock
                            </span>
                          ) : qty <= p.minStockAlert ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setAdjustingProduct(p)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stock Movement History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-900">
            Recent Stock Movements
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Change</th>
                  <th className="px-4 py-3">New Qty</th>
                  <th className="px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(m.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {m.product.brand} {m.product.name}
                    </td>
                    <td className="px-4 py-3">
                      {m.type === 'IN' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-medium">
                          <ArrowUpCircle className="w-3.5 h-3.5" /> IN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 text-xs font-medium">
                          <ArrowDownCircle className="w-3.5 h-3.5" /> {m.type}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {m.quantityChange > 0 ? `+${m.quantityChange}` : m.quantityChange}
                    </td>
                    <td className="px-4 py-3 font-semibold">{m.newQty}</td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{m.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
