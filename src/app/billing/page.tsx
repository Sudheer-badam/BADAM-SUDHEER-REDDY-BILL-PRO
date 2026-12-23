'use client';

import React, { useEffect, useState, useRef } from 'react';
import { AppShell } from '@/components/AppShell';
import { IndiaAddressPicker, AddressValue } from '@/components/IndiaAddressPicker';
import { A4Receipt, ReceiptData } from '@/components/A4Receipt';
import { calculateBill } from '@/lib/gst';
import { Search, Plus, Trash2, Printer, Download, Eye, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface Shop {
  id: string;
  name: string;
  ownerName: string;
  logoUrl?: string | null;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  phone: string;
  gstNumber?: string | null;
  signature?: { signatureDataUrl: string } | null;
  settings?: { defaultGstRate: number; taxInclusiveDefault: boolean } | null;
}

interface Product {
  id: string;
  brand: string;
  name: string;
  sku: string;
  sellingPrice: number;
  gstPercentage: number;
  inventory?: { quantity: number } | null;
}

interface Customer {
  id: string;
  fullName: string;
  mobile: string;
  address: string;
  state: string;
  district: string;
  mandal?: string | null;
  village?: string | null;
  pinCode: string;
}

interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  gstPercentage: number;
}

export default function BillingPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [shopId, setShopId] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Customer state
  const [custSearch, setCustSearch] = useState('');
  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [custAddress, setCustAddress] = useState<AddressValue>({
    address: '',
    state: '',
    district: '',
    mandal: '',
    village: '',
    pinCode: '',
  });

  // Cart state
  const [prodSearch, setProdSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [isInterState, setIsInterState] = useState(false);
  const [taxInclusive, setTaxInclusive] = useState(false);

  // UI state
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    setIdempotencyKey(crypto.randomUUID());
  }, []);
  const [savedReceipt, setSavedReceipt] = useState<ReceiptData | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [waMessage, setWaMessage] = useState('');
  const receiptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/shops')
      .then((r) => r.json())
      .then((d) => {
        const list: Shop[] = d.shops || [];
        setShops(list);
        if (list.length > 0) {
          setShopId(list[0].id);
          setTaxInclusive(Boolean(list[0].settings?.taxInclusiveDefault));
        }
      });
  }, []);

  useEffect(() => {
    if (!shopId) return;
    fetch(`/api/products?shopId=${shopId}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []));
    fetch(`/api/customers?shopId=${shopId}`)
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers || []));
    setCart([]);
    setSavedReceipt(null);
    setPreviewMode(false);
  }, [shopId]);

  const activeShop = shops.find((s) => s.id === shopId);

  function selectCustomer(c: Customer) {
    setCustName(c.fullName);
    setCustMobile(c.mobile);
    setCustAddress({
      address: c.address,
      state: c.state,
      district: c.district,
      mandal: c.mandal || '',
      village: c.village || '',
      pinCode: c.pinCode,
    });
    setCustSearch('');
  }

  function addToCart(p: Product) {
    const avail = p.inventory?.quantity ?? 0;
    if (avail <= 0) {
      setError(`"${p.name}" is out of stock.`);
      return;
    }
    setError('');
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === p.id);
      if (existing) {
        if (existing.quantity + 1 > avail) {
          setError(`Cannot exceed available stock (${avail}) for "${p.name}".`);
          return prev;
        }
        return prev.map((i) => (i.product.id === p.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { product: p, quantity: 1, unitPrice: p.sellingPrice, gstPercentage: p.gstPercentage }];
    });
  }

  function updateQty(productId: string, qty: number) {
    const item = cart.find((i) => i.product.id === productId);
    if (!item) return;
    const avail = item.product.inventory?.quantity ?? 0;
    if (qty > avail) {
      setError(`Only ${avail} units available for "${item.product.name}".`);
      return;
    }
    setError('');
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: Math.max(1, qty) } : i))
    );
  }

  const summary = calculateBill(
    cart.map((c) => ({ quantity: c.quantity, unitPrice: c.unitPrice, gstPercentage: c.gstPercentage })),
    { discount, isInterState, taxInclusive }
  );

  async function handleConfirmAndSave() {
    if (!shopId || !custName.trim() || !custMobile.trim() || cart.length === 0) {
      setError('Please select a shop, enter customer name & mobile, and add at least one product.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId,
          idempotencyKey,
          discount,
          isInterState,
          taxInclusive,
          customer: {
            fullName: custName,
            mobile: custMobile,
            ...custAddress,
          },
          items: cart.map((c) => ({
            productId: c.product.id,
            quantity: c.quantity,
            unitPrice: c.unitPrice,
            gstPercentage: c.gstPercentage,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to generate receipt.');
      } else {
        setSavedReceipt(data.receipt);
        setPreviewMode(false);
        setIdempotencyKey(crypto.randomUUID());
        // Refresh products stock
        fetch(`/api/products?shopId=${shopId}`)
          .then((r) => r.json())
          .then((d) => setProducts(d.products || []));
      }
    } catch {
      setError('Network error while saving receipt.');
    } finally {
      setSaving(false);
    }
  }

  function openWhatsAppPreview() {
    if (!savedReceipt) return;
    const itemsText = savedReceipt.items
      .map((i, idx) => `${idx + 1}. ${i.productBrand} ${i.productName} x${i.quantity} = ₹${i.totalAmount.toFixed(2)}`)
      .join('\n');
    const msg = [
      `*${savedReceipt.shop.name.toUpperCase()}*`,
      `_CUSTOMER COPY_`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Address: ${savedReceipt.shop.address}, ${savedReceipt.shop.district}, ${savedReceipt.shop.state} - ${savedReceipt.shop.pinCode}`,
      `Ph: ${savedReceipt.shop.phone}${savedReceipt.shop.gstNumber ? ` | GSTIN: ${savedReceipt.shop.gstNumber}` : ''}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `*Receipt No:* ${savedReceipt.formattedNumber}`,
      `*Date:* ${new Date(savedReceipt.createdAt).toLocaleString('en-IN')}`,
      `*Customer:* ${savedReceipt.customer.fullName} (${savedReceipt.customer.mobile})`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `*ITEMS PURCHASED:*`,
      itemsText,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Subtotal: ₹${savedReceipt.subtotal.toFixed(2)}`,
      savedReceipt.isInterState
        ? `IGST: ₹${savedReceipt.igstAmount.toFixed(2)}`
        : `CGST: ₹${savedReceipt.cgstAmount.toFixed(2)} | SGST: ₹${savedReceipt.sgstAmount.toFixed(2)}`,
      ...(savedReceipt.discount > 0 ? [`Discount: -₹${savedReceipt.discount.toFixed(2)}`] : []),
      `*GRAND TOTAL: ₹${savedReceipt.grandTotal.toFixed(2)}*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Thank you for shopping with us!`,
      `_Powered by BADAM SUDHEER REDDY BILL PRO_`,
    ].join('\n');
    setWaMessage(msg);
    setWaModalOpen(true);
  }

  async function confirmSendWhatsApp(finalMsg: string) {
    if (!savedReceipt) return;
    setWaModalOpen(false);
    const customerHalf = document.getElementById('customer-copy-half');
    if (customerHalf) {
      try {
        const canvas = await html2canvas(customerHalf, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', [210, 145]);
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 145);
        const pdfBlob = pdf.output('blob');
        const fileName = `Customer-Copy-${savedReceipt.formattedNumber}.pdf`;
        const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
        if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            files: [pdfFile],
            title: `Receipt ${savedReceipt.formattedNumber}`,
            text: finalMsg,
          });
          return;
        }
        pdf.save(fileName);
      } catch {
        // continue to WhatsApp
      }
    }
    const phone = savedReceipt.customer.mobile.replace(/\D/g, '');
    const waPhone = phone.length === 10 ? `91${phone}` : phone;
    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(finalMsg)}`, '_blank');
  }

  async function handleDownloadPdf() {
    if (!receiptRef.current || !savedReceipt) return;
    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
      pdf.save(`Receipt-${savedReceipt.formattedNumber}.pdf`);
    } catch {
      window.print();
    }
  }

  const filteredCustomers = custSearch.trim()
    ? customers.filter(
        (c) =>
          c.fullName.toLowerCase().includes(custSearch.toLowerCase()) ||
          c.mobile.includes(custSearch.trim())
      )
    : [];

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(prodSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(prodSearch.toLowerCase())
  );

  // If receipt is saved, show A4 2-copy view with Print & Download PDF
  if (savedReceipt) {
    return (
      <AppShell>
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 print:hidden">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-5 h-5" />
              Receipt #{savedReceipt.formattedNumber} Saved & Stock Updated!
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800"
              >
                <Printer className="w-4 h-4" />
                Print A4 (2 Copies)
              </button>
              <button
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
              <button
                onClick={() => {
                  setSavedReceipt(null);
                  setCart([]);
                  setCustName('');
                  setCustMobile('');
                }}
                className="px-4 py-2 border border-slate-300 rounded-xl text-sm font-medium hover:bg-slate-50"
              >
                New Bill
              </button>
            </div>
          </div>

          <div className="overflow-x-auto pb-8">
            <A4Receipt receipt={savedReceipt} containerRef={receiptRef} />
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Generate Billing Receipt</h1>
            <p className="text-sm text-slate-500">Select shop, customer, and products to generate an A4 2-copy GST receipt.</p>
          </div>
          <select
            value={shopId}
            onChange={(e) => setShopId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold"
          >
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Customer + Products */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="font-semibold text-slate-900">1. Customer Details</h2>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={custSearch}
                  onChange={(e) => setCustSearch(e.target.value)}
                  placeholder="Search existing customer by name or mobile..."
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm"
                />
                {filteredCustomers.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                    {filteredCustomers.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectCustomer(c)}
                        className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 text-sm border-b last:border-b-0"
                      >
                        <div className="font-medium text-slate-900">{c.fullName}</div>
                        <div className="text-xs text-slate-500">
                          {c.mobile} • {c.district}, {c.state}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Customer Full Name *"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  value={custMobile}
                  onChange={(e) => setCustMobile(e.target.value)}
                  placeholder="Mobile Number *"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <IndiaAddressPicker value={custAddress} onChange={setCustAddress} />
            </div>

            {/* Product Search & Selection */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="font-semibold text-slate-900">2. Add Products</h2>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search products by brand, name, or SKU..."
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto">
                {filteredProducts.map((p) => {
                  const qty = p.inventory?.quantity ?? 0;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addToCart(p)}
                      disabled={qty <= 0}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-emerald-400 text-left disabled:opacity-50"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-sm text-slate-900 truncate">
                          {p.brand} {p.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          ₹{p.sellingPrice.toFixed(2)} • GST {p.gstPercentage}% • Stock: {qty}
                        </div>
                      </div>
                      <Plus className="w-4 h-4 text-emerald-600 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Bill Summary & Branding Preview */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="font-semibold text-slate-900">3. Billing Cart</h2>
              {cart.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No items added yet.</p>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between gap-2 border-b pb-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">
                          {item.product.brand} {item.product.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          ₹{item.unitPrice} × {item.quantity} (GST {item.gstPercentage}%)
                        </div>
                      </div>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateQty(item.product.id, Number(e.target.value))}
                        className="w-16 rounded border border-slate-300 px-2 py-1 text-sm text-center"
                      />
                      <button
                        type="button"
                        onClick={() => setCart((prev) => prev.filter((i) => i.product.id !== item.product.id))}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Tax Options */}
              <div className="space-y-2 pt-2 border-t text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInterState}
                    onChange={(e) => setIsInterState(e.target.checked)}
                  />
                  Inter-state transaction (IGST instead of CGST+SGST)
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taxInclusive}
                    onChange={(e) => setTaxInclusive(e.target.checked)}
                  />
                  Selling prices are already GST-inclusive
                </label>
                <div className="flex items-center justify-between pt-1">
                  <span>Discount (₹):</span>
                  <input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-24 rounded border border-slate-300 px-2 py-1 text-right"
                  />
                </div>
              </div>

              {/* Totals */}
              <div className="pt-3 border-t space-y-1 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>₹{summary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total GST:</span>
                  <span>₹{summary.totalTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-base text-slate-900 pt-1 border-t">
                  <span>Grand Total:</span>
                  <span>₹{summary.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Branding & Signature Preview */}
              {activeShop && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="font-semibold text-slate-700">Shop Branding Preview:</div>
                  <div>{activeShop.name} (Prop: {activeShop.ownerName})</div>
                  {activeShop.signature?.signatureDataUrl ? (
                    <img src={activeShop.signature.signatureDataUrl} alt="Sig" className="h-8 object-contain" />
                  ) : (
                    <div className="text-amber-600">No digital signature saved for this shop.</div>
                  )}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  disabled={cart.length === 0}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-slate-300 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  {previewMode ? 'Hide Preview' : 'Preview'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAndSave}
                  disabled={saving || cart.length === 0}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirm & Save
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Modal/Section (does NOT reduce inventory) */}
        {previewMode && activeShop && cart.length > 0 && (
          <div className="bg-slate-200 p-4 rounded-2xl overflow-x-auto">
            <p className="text-center text-xs font-medium text-slate-600 mb-3">
              RECEIPT PREVIEW (Stock will only be reduced after clicking &quot;Confirm & Save&quot;)
            </p>
            <A4Receipt
              receipt={{
                id: 'preview',
                formattedNumber: 'PREVIEW',
                createdAt: new Date().toISOString(),
                subtotal: summary.subtotal,
                discount: summary.discount,
                cgstAmount: summary.cgstAmount,
                sgstAmount: summary.sgstAmount,
                igstAmount: summary.igstAmount,
                totalTax: summary.totalTax,
                grandTotal: summary.grandTotal,
                isInterState,
                taxInclusive,
                shop: activeShop,
                customer: {
                  fullName: custName || 'Walk-in Customer',
                  mobile: custMobile || 'N/A',
                  address: custAddress.address || 'N/A',
                  district: custAddress.district || '',
                  state: custAddress.state || '',
                  pinCode: custAddress.pinCode || '',
                },
                items: cart.map((c, idx) => ({
                  id: String(idx),
                  productBrand: c.product.brand,
                  productName: c.product.name,
                  quantity: summary.items[idx].quantity,
                  unitPrice: summary.items[idx].unitPrice,
                  gstPercentage: summary.items[idx].gstPercentage,
                  taxAmount: summary.items[idx].taxAmount,
                  totalAmount: summary.items[idx].totalAmount,
                })),
              }}
            />
          </div>
        )}
      </div>
    </AppShell>
  );
}
