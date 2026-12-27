'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppShell } from '@/components/AppShell';
import { BarcodeScannerModal } from '@/components/BarcodeScannerModal';
import { notifyStockChanged } from '@/components/LiveStockMiniScreen';
import {
  IntelligentItemScannerModal,
  IntelligentScannedProduct,
} from '@/components/IntelligentItemScannerModal';
import { Search, Plus, Loader2, Package, Pencil, Trash2, Camera, Keyboard, Globe, Sparkles } from 'lucide-react';

interface Shop {
  id: string;
  name: string;
}

interface Product {
  id: string;
  brand: string;
  name: string;
  description?: string | null;
  category: string;
  sku: string;
  barcode?: string | null;
  weight?: string | null;
  batchCode?: string | null;
  mfgDate?: string | null;
  expDate?: string | null;
  purchasePrice: number;
  sellingPrice: number;
  gstPercentage: number;
  minStockAlert: number;
  inventory?: { quantity: number } | null;
}

export default function ProductsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [shopId, setShopId] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [brand, setBrand] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [weight, setWeight] = useState('');
  const [batchCode, setBatchCode] = useState('');
  const [mfgDate, setMfgDate] = useState('');
  const [expDate, setExpDate] = useState('');
  const [stockQuantity, setStockQuantity] = useState(10);
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [gstPercentage, setGstPercentage] = useState(18);
  const [minStockAlert, setMinStockAlert] = useState(5);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [aiScannerOpen, setAiScannerOpen] = useState(false);
  const [scanTarget, setScanTarget] = useState<'form' | 'search'>('form');
  const [lookingUpOnline, setLookingUpOnline] = useState(false);
  const [lookupInfo, setLookupInfo] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/shops')
      .then((r) => r.json())
      .then((d) => {
        const list = d.shops || [];
        setShops(list);
        if (list.length > 0) setShopId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const fetchProducts = useCallback(async () => {
    if (!shopId) return;
    const res = await fetch(`/api/products?shopId=${shopId}&q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setProducts(data.products || []);
  }, [shopId, q]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  async function handleDelete(p: Product) {
    if (!confirm(`Delete "${p.brand} ${p.name}"?`)) return;
    const res = await fetch(`/api/products/${p.id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchProducts();
      notifyStockChanged();
    }
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setBrand(p.brand);
    setName(p.name);
    setDescription(p.description || '');
    setCategory(p.category);
    setSku(p.sku);
    setBarcode(p.barcode || '');
    setWeight(p.weight || '');
    setBatchCode(p.batchCode || '');
    setMfgDate(p.mfgDate || '');
    setExpDate(p.expDate || '');
    setPurchasePrice(p.purchasePrice);
    setSellingPrice(p.sellingPrice);
    setGstPercentage(p.gstPercentage);
    setMinStockAlert(p.minStockAlert);
    setShowForm(true);
  }

  function startNewManual() {
    setEditingId(null);
    setBrand('');
    setName('');
    setDescription('');
    setCategory('General');
    setSku('');
    setBarcode('');
    setWeight('');
    setBatchCode('');
    setMfgDate('');
    setExpDate('');
    setStockQuantity(10);
    setPurchasePrice(0);
    setSellingPrice(0);
    setGstPercentage(18);
    setMinStockAlert(5);
    setLookupInfo(null);
    setShowForm(true);
  }

  function handleApplyAiScan(data: IntelligentScannedProduct) {
    setEditingId(null);
    setBrand(data.brand);
    setName(data.name);
    setCategory(data.category);
    setSellingPrice(data.sellingPrice);
    setPurchasePrice(data.purchasePrice);
    setGstPercentage(data.gstPercentage);
    setBatchCode(data.batchCode);
    setMfgDate(data.mfgDate);
    setExpDate(data.expDate);
    setBarcode(data.barcode);
    setWeight(data.weight || '');
    setSku(data.sku);
    setDescription(data.description);
    setStockQuantity(data.stockQuantity);
    setMinStockAlert(data.minStockAlert);
    setLookupInfo({
      ok: true,
      text: 'AI Camera scanned item details applied. Verify Stock Quantity and click Save Product.',
    });
    setShowForm(true);
  }

  async function lookupBarcodeOnline(code: string) {
    const clean = code.trim();
    if (!clean) return;
    setLookingUpOnline(true);
    setLookupInfo(null);
    try {
      const res = await fetch(`/api/products/lookup-barcode?code=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (data.found) {
        if (data.brand) setBrand(data.brand);
        if (data.name) setName(data.name);
        if (data.weight) setWeight(data.weight);
        if (data.category) setCategory(data.category);
        if (data.description) setDescription(data.description);
        setLookupInfo({
          ok: true,
          text: `Auto-filled from ${data.source}: ${data.brand || ''} ${data.name || ''} — please enter your Selling Price.`,
        });
      } else {
        setLookupInfo({
          ok: false,
          text: data.message || `Barcode "${clean}" not found online. Please enter details manually.`,
        });
      }
    } catch {
      setLookupInfo({
        ok: false,
        text: 'Online lookup failed. Please enter product details manually.',
      });
    } finally {
      setLookingUpOnline(false);
    }
  }

  function handleBarcodeScanned(code: string) {
    if (scanTarget === 'search') {
      setQ(code);
      return { ok: true, message: `Searching for barcode: ${code}` };
    }
    setBarcode(code);
    if (!sku.trim()) {
      setSku(code);
    }
    setShowForm(true);
    lookupBarcodeOnline(code);
    return { ok: true, message: `Barcode scanned: ${code} (looking up online...)` };
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId,
          brand,
          name,
          description,
          category,
          sku,
          barcode,
          weight,
          batchCode,
          mfgDate,
          expDate,
          stockQuantity,
          purchasePrice,
          sellingPrice,
          gstPercentage,
          minStockAlert,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save product');
      } else {
        setShowForm(false);
        setEditingId(null);
        setBrand('');
        setName('');
        setDescription('');
        setSku('');
        setBarcode('');
        setWeight('');
        setBatchCode('');
        setMfgDate('');
        setExpDate('');
        fetchProducts();
        notifyStockChanged();
      }
    } catch {
      setError('Network error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Products</h1>
            <p className="text-sm text-slate-500">Add and manage products independently for each shop.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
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
            <button
              type="button"
              onClick={() => setAiScannerOpen(true)}
              disabled={!shopId}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              AI Camera Scan Item
            </button>
            <button
              type="button"
              onClick={() => {
                startNewManual();
                setScanTarget('form');
                setScannerOpen(true);
              }}
              disabled={!shopId}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium disabled:opacity-50"
            >
              <Camera className="w-4 h-4" />
              Scan Barcode
            </button>
            <button
              type="button"
              onClick={() => {
                if (showForm && !editingId) {
                  setShowForm(false);
                } else {
                  startNewManual();
                }
              }}
              disabled={!shopId}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Manual Add
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold text-slate-900">
                {editingId ? 'Edit Product Details' : 'New Product Details'}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAiScannerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-50 border border-violet-200 text-violet-700 hover:bg-violet-100 text-xs font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Scan Item Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScanTarget('form');
                    setScannerOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Scan Barcode
                </button>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Keyboard className="w-3.5 h-3.5" />
                  or enter manually
                </span>
              </div>
            </div>
            {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}
            {lookingUpOnline && (
              <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Searching internet catalog for barcode details...
              </div>
            )}
            {lookupInfo && !lookingUpOnline && (
              <div
                className={`p-3 rounded-lg text-sm border ${
                  lookupInfo.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {lookupInfo.text}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Brand *</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Samsung"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Galaxy M34 5G"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Weight / Size (Optional)</label>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g. 250 ml, 500 g, 1 kg"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">SKU / Code *</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. SAM-M34"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Barcode (Scan or Enter)</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="Scan or type barcode"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setScanTarget('form');
                      setScannerOpen(true);
                    }}
                    title="Scan Barcode with Camera"
                    className="px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1 shrink-0"
                  >
                    <Camera className="w-4 h-4" />
                    Scan
                  </button>
                  <button
                    type="button"
                    onClick={() => lookupBarcodeOnline(barcode)}
                    disabled={!barcode.trim() || lookingUpOnline}
                    title="Auto-fill Product Details from Internet"
                    className="px-2.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium flex items-center gap-1 shrink-0 disabled:opacity-50"
                  >
                    <Globe className="w-4 h-4" />
                    Auto-Fill
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Initial Stock Qty *</label>
                <input
                  type="number"
                  min={0}
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Batch Code (Optional)</label>
                <input
                  type="text"
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value)}
                  placeholder="e.g. BT2409A"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Mfg Date (Optional)</label>
                <input
                  type="text"
                  value={mfgDate}
                  onChange={(e) => setMfgDate(e.target.value)}
                  placeholder="e.g. 08/2026"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Exp Date (Optional)</label>
                <input
                  type="text"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  placeholder="e.g. 07/2028"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">GST % *</label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  step="0.5"
                  value={gstPercentage}
                  onChange={(e) => setGstPercentage(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Min Stock Alert *</label>
                <input
                  type="number"
                  min={0}
                  value={minStockAlert}
                  onChange={(e) => setMinStockAlert(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Product
              </button>
            </div>
          </form>
        )}

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products by brand, name, SKU, barcode, or category..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setScanTarget('search');
              setScannerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-sm font-medium text-slate-700 shrink-0"
          >
            <Camera className="w-4 h-4 text-indigo-600" />
            Scan Search
          </button>
        </div>

        <BarcodeScannerModal
          open={scannerOpen}
          onClose={() => setScannerOpen(false)}
          onScan={handleBarcodeScanned}
          title={scanTarget === 'search' ? 'Scan Barcode to Search Product' : 'Scan Product Barcode'}
        />

        <IntelligentItemScannerModal
          open={aiScannerOpen}
          shopId={shopId}
          onClose={() => setAiScannerOpen(false)}
          onApplyToForm={handleApplyAiScan}
          onProductSaved={fetchProducts}
        />

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
            </div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              No products found for this shop.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b">
                  <tr>
                    <th className="px-4 py-3">Brand & Product</th>
                    <th className="px-4 py-3">SKU / Batch / Dates</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Selling Price</th>
                    <th className="px-4 py-3">GST %</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => {
                    const qty = p.inventory?.quantity ?? 0;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          <div>{p.brand} {p.name}</div>
                          {p.weight && (
                            <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
                              Weight / Size: {p.weight}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          <div>{p.sku}</div>
                          {p.barcode && (
                            <div className="text-[11px] text-indigo-600">Barcode: {p.barcode}</div>
                          )}
                          {p.batchCode && (
                            <div className="text-[11px] text-slate-700">Batch: {p.batchCode}</div>
                          )}
                          {(p.mfgDate || p.expDate) && (
                            <div className="text-[11px] text-amber-700">
                              {p.mfgDate ? `Mfg: ${p.mfgDate}` : ''}
                              {p.mfgDate && p.expDate ? ' | ' : ''}
                              {p.expDate ? `Exp: ${p.expDate}` : ''}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{p.category}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">₹{p.sellingPrice.toFixed(2)}</td>
                        <td className="px-4 py-3 text-slate-600">{p.gstPercentage}%</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                              qty === 0
                                ? 'bg-rose-100 text-rose-700'
                                : qty <= p.minStockAlert
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {qty} units
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => startEdit(p)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-xs font-medium text-rose-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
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
      </div>
    </AppShell>
  );
}
