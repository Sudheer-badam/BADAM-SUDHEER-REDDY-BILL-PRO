'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppShell } from '@/components/AppShell';
import { IndiaAddressPicker, AddressValue } from '@/components/IndiaAddressPicker';
import { Search, Plus, Loader2, Users } from 'lucide-react';

interface Shop {
  id: string;
  name: string;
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

export default function CustomersPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [shopId, setShopId] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState<AddressValue>({
    address: '',
    state: '',
    district: '',
    mandal: '',
    village: '',
    pinCode: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

  const fetchCustomers = useCallback(async () => {
    if (!shopId) return;
    const res = await fetch(`/api/customers?shopId=${shopId}&q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setCustomers(data.customers || []);
  }, [shopId, q]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopId, fullName, mobile, ...address }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save customer');
      } else {
        setShowForm(false);
        setFullName('');
        setMobile('');
        setAddress({ address: '', state: '', district: '', mandal: '', village: '', pinCode: '' });
        fetchCustomers();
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
            <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
            <p className="text-sm text-slate-500">Manage shop-wise customers with India-wide address lookup.</p>
          </div>
          <div className="flex items-center gap-3">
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
              onClick={() => setShowForm(!showForm)}
              disabled={!shopId}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add Customer
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="font-semibold text-slate-900">Register / Update Customer</h2>
            {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>
            <IndiaAddressPicker value={address} onChange={setAddress} />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Customer
              </button>
            </div>
          </form>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customers by name or mobile number..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
            </div>
          ) : customers.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              No customers found for this shop.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b">
                  <tr>
                    <th className="px-4 py-3">Customer Name</th>
                    <th className="px-4 py-3">Mobile</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3">District / State</th>
                    <th className="px-4 py-3">PIN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{c.fullName}</td>
                      <td className="px-4 py-3 text-slate-700">{c.mobile}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {[c.address, c.village, c.mandal].filter(Boolean).join(', ')}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {c.district}, {c.state}
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-mono">{c.pinCode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
