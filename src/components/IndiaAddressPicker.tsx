'use client';

import React, { useState } from 'react';
import {
  INDIAN_STATES,
  getDistrictsByState,
  getMandalsByDistrict,
  getVillagesByMandal,
} from '@/lib/india-locations';
import { Search, Loader2, ArrowRight, CheckCircle2, MapPin } from 'lucide-react';

export interface AddressValue {
  address: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  pinCode: string;
}

export function IndiaAddressPicker({
  value,
  onChange,
}: {
  value: AddressValue;
  onChange: (next: AddressValue) => void;
}) {
  const [lookingUp, setLookingUp] = useState(false);
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [manualMode, setManualMode] = useState(false);
  const [apiOffices, setApiOffices] = useState<
    Array<{ name: string; block?: string; district: string; state: string }>
  >([]);

  const hasPinResults = apiOffices.length > 0;
  const districts = hasPinResults
    ? Array.from(new Set(apiOffices.map((o) => o.district).filter(Boolean)))
    : getDistrictsByState(value.state);
  const mandals = hasPinResults
    ? Array.from(new Set(apiOffices.map((o) => o.block).filter(Boolean) as string[]))
    : getMandalsByDistrict(value.state, value.district);
  const villages = hasPinResults
    ? Array.from(
        new Set(
          apiOffices
            .filter((o) => !value.mandal || !o.block || o.block === value.mandal)
            .map((o) => o.name)
            .filter(Boolean)
        )
      )
    : getVillagesByMandal(value.state, value.district, value.mandal);

  async function handlePinLookup() {
    if (!/^\d{6}$/.test(value.pinCode.trim())) {
      setPinMsg('Enter a valid 6-digit PIN code first.');
      return;
    }
    setLookingUp(true);
    setPinMsg(null);
    try {
      const res = await fetch(`/api/locations/pincode?pin=${value.pinCode.trim()}`);
      const data = await res.json();
      if (!res.ok) {
        setApiOffices([]);
        setPinMsg(data.error || 'PIN lookup failed. You can enter address manually.');
      } else {
        const offices: Array<{ name: string; block?: string; district: string; state: string }> =
          data.postOffices || [];
        const uniqueBlocks = Array.from(new Set(offices.map((o) => o.block).filter(Boolean) as string[]));
        const uniqueVillages = Array.from(new Set(offices.map((o) => o.name).filter(Boolean)));
        setApiOffices(offices);
        onChange({
          ...value,
          state: data.state || value.state,
          district: data.district || value.district,
          mandal: data.mandal || uniqueBlocks[0] || '',
          village: data.village || uniqueVillages[0] || '',
        });
        setPinMsg(`Found ${uniqueVillages.length} villages/post offices in ${data.district}, ${data.state}`);
      }
    } catch {
      setApiOffices([]);
      setPinMsg('Network error during PIN lookup. Enter manually.');
    } finally {
      setLookingUp(false);
    }
  }

  const fullAddressParts = [
    value.address,
    value.village,
    value.mandal,
    value.district,
    value.state,
    value.pinCode ? `PIN: ${value.pinCode}` : '',
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Step-by-Step Arrow Progress: State -> District -> Mandal -> Village */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { label: 'State', val: value.state },
            { label: 'District', val: value.district },
            { label: 'Mandal', val: value.mandal },
            { label: 'Village/City', val: value.village },
          ].map((step, idx, arr) => (
            <React.Fragment key={step.label}>
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium ${
                  step.val
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-white text-slate-500 border border-slate-200'
                }`}
              >
                {step.val && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                <span>{step.val || step.label}</span>
              </div>
              {idx < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />}
            </React.Fragment>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setManualMode(!manualMode)}
          className="text-xs font-medium text-indigo-600 hover:underline"
        >
          {manualMode ? 'Use Dropdowns' : 'Enter Manually'}
        </button>
      </div>

      {/* PIN Code + State */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">PIN Code *</label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={value.pinCode}
              onChange={(e) => {
                setApiOffices([]);
                onChange({ ...value, pinCode: e.target.value.replace(/\D/g, '') });
              }}
              placeholder="e.g. 515001"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
            <button
              type="button"
              onClick={handlePinLookup}
              disabled={lookingUp}
              className="px-3.5 py-2 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 disabled:opacity-50 flex items-center gap-1.5 shrink-0"
            >
              {lookingUp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              Lookup
            </button>
          </div>
          {pinMsg && <p className="text-xs text-emerald-700 mt-1">{pinMsg}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">State *</label>
          {manualMode ? (
            <input
              type="text"
              value={value.state}
              onChange={(e) =>
                onChange({ ...value, state: e.target.value, district: '', mandal: '', village: '' })
              }
              placeholder="Enter State"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          ) : (
            <select
              value={INDIAN_STATES.includes(value.state) ? value.state : ''}
              onChange={(e) => {
                setApiOffices([]);
                onChange({ ...value, state: e.target.value, district: '', mandal: '', village: '' });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            >
              <option value="">-- Select State --</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* District, Mandal, Village */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">District *</label>
          {manualMode || districts.length === 0 ? (
            <input
              type="text"
              value={value.district}
              onChange={(e) => onChange({ ...value, district: e.target.value, mandal: '', village: '' })}
              placeholder="Enter District"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          ) : (
            <select
              value={districts.includes(value.district) ? value.district : ''}
              onChange={(e) => {
                setApiOffices([]);
                onChange({ ...value, district: e.target.value, mandal: '', village: '' });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            >
              <option value="">-- Select District --</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Mandal / Taluk</label>
          {manualMode || mandals.length === 0 ? (
            <input
              type="text"
              value={value.mandal}
              onChange={(e) => onChange({ ...value, mandal: e.target.value, village: '' })}
              placeholder="Enter Mandal / Taluk"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          ) : (
            <select
              value={mandals.includes(value.mandal) ? value.mandal : ''}
              onChange={(e) => onChange({ ...value, mandal: e.target.value, village: '' })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="">-- Select Mandal --</option>
              {mandals.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Village / City</label>
          {manualMode || villages.length === 0 ? (
            <input
              type="text"
              value={value.village}
              onChange={(e) => onChange({ ...value, village: e.target.value })}
              placeholder="Enter Village / City"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          ) : (
            <select
              value={villages.includes(value.village) ? value.village : ''}
              onChange={(e) => onChange({ ...value, village: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="">-- Select Village / City --</option>
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Street / Complete Address */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Complete Street Address *</label>
        <textarea
          rows={2}
          value={value.address}
          onChange={(e) => onChange({ ...value, address: e.target.value })}
          placeholder="Door No, Street, Landmark..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          required
        />
      </div>

      {/* Live Full Address Preview */}
      {fullAddressParts.length > 0 && (
        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-900">
          <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Full Address Preview: </span>
            <span>{fullAddressParts.join(', ')}</span>
          </div>
        </div>
      )}
    </div>
  );
}
