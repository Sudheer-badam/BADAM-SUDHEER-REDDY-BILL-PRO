'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { IndiaAddressPicker, AddressValue } from '@/components/IndiaAddressPicker';
import { SignaturePad } from '@/components/SignaturePad';
import { Loader2, Upload, ArrowLeft, CheckCircle2, Package, Users, Boxes, Receipt } from 'lucide-react';

export default function ManageShopPage() {
  const { shopId } = useParams<{ shopId: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [regDetails, setRegDetails] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [receiptPrefix, setReceiptPrefix] = useState('');
  const [defaultGstRate, setDefaultGstRate] = useState(18);
  const [taxInclusiveDefault, setTaxInclusiveDefault] = useState(false);
  const [upiId, setUpiId] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const [address, setAddress] = useState<AddressValue>({
    address: '',
    state: '',
    district: '',
    mandal: '',
    village: '',
    pinCode: '',
  });

  useEffect(() => {
    fetch(`/api/shops/${shopId}`)
      .then((r) => {
        if (r.status === 401) router.push('/login');
        return r.json();
      })
      .then((d) => {
        if (d.shop) {
          const s = d.shop;
          setName(s.name || '');
          setOwnerName(s.ownerName || '');
          setLogoUrl(s.logoUrl || '');
          setPhone(s.phone || '');
          setAltPhone(s.altPhone || '');
          setEmail(s.email || '');
          setGstNumber(s.gstNumber || '');
          setRegDetails(s.regDetails || '');
          setSignatureDataUrl(s.signature?.signatureDataUrl || '');
          setReceiptPrefix(s.settings?.receiptPrefix || '');
          setDefaultGstRate(s.settings?.defaultGstRate ?? 18);
          setTaxInclusiveDefault(Boolean(s.settings?.taxInclusiveDefault));
          setUpiId(s.settings?.upiId || '');
          setHasGeminiKey(Boolean(s.settings?.hasGeminiKey));
          setGeminiApiKey(s.settings?.hasGeminiKey ? 'CONFIGURED' : '');
          setAddress({
            address: s.address || '',
            state: s.state || '',
            district: s.district || '',
            mandal: s.mandal || '',
            village: s.village || '',
            pinCode: s.pinCode || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [shopId, router]);

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const res = await fetch(`/api/shops/${shopId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          ownerName,
          logoUrl,
          phone,
          altPhone,
          email,
          gstNumber,
          regDetails,
          signatureDataUrl,
          receiptPrefix,
          defaultGstRate,
          taxInclusiveDefault,
          upiId,
          geminiApiKey,
          ...address,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update shop');
      } else {
        setMsg('Shop details and branding updated successfully.');
      }
    } catch {
      setError('Network error.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/shops" className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50">
              <ArrowLeft className="w-4 h-4 text-slate-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{name || 'Manage Shop'}</h1>
              <p className="text-sm text-slate-500">Edit shop details, branding, signature, and billing defaults.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href={`/products?shopId=${shopId}`} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-emerald-600" /> Products
            </Link>
            <Link href={`/inventory?shopId=${shopId}`} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-emerald-600" /> Inventory
            </Link>
            <Link href={`/customers?shopId=${shopId}`} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-600" /> Customers
            </Link>
            <Link href={`/billing?shopId=${shopId}`} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5" /> Generate Receipt
            </Link>
          </div>
        </div>

        {msg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {msg}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
        )}

        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Shop Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Owner Name *</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Shop Logo</label>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer">
                <Upload className="w-4 h-4" />
                Change Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              {logoUrl && (
                <img src={logoUrl} alt="Shop Logo" className="h-12 w-12 object-contain rounded-lg border border-slate-200" />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Shop Phone *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Alternative Phone</label>
              <input
                type="tel"
                value={altPhone}
                onChange={(e) => setAltPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">GST Number</label>
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Registration Details</label>
              <input
                type="text"
                value={regDetails}
                onChange={(e) => setRegDetails(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Billing Settings */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Receipt Prefix (Optional)</label>
              <input
                type="text"
                value={receiptPrefix}
                onChange={(e) => setReceiptPrefix(e.target.value)}
                placeholder="e.g. INV-"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Default GST %</label>
              <input
                type="number"
                min={0}
                max={28}
                step={0.5}
                value={defaultGstRate}
                onChange={(e) => setDefaultGstRate(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Shop UPI ID (for QR Payments)</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. 9848012345@ybl"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={taxInclusiveDefault}
                onChange={(e) => setTaxInclusiveDefault(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Prices are GST-inclusive by default
            </label>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-indigo-950">
                AI Vision Scanner Key (Optional Gemini API Key for Auto-Reading Product Photos)
              </label>
              {hasGeminiKey && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                  Configured
                </span>
              )}
            </div>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="Paste free Google AI Studio key (AIza...) for 99% AI photo auto-fill"
              className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <p className="text-[11px] text-indigo-700">
              Without an AI key, the scanner uses browser OCR + barcode lookup. Get a free key at{' '}
              <span className="font-mono font-semibold">aistudio.google.com/apikey</span> to auto-read stylized fonts, curved bottles, batch codes, and expiry dates.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Shop Address</h3>
            <IndiaAddressPicker value={address} onChange={setAddress} />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Digital Signature</h3>
            <SignaturePad value={signatureDataUrl} onChange={setSignatureDataUrl} />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
