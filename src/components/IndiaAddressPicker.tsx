'use client';

import React, { useState } from 'react';
import {
  INDIAN_STATES,
  getDistrictsByState,
  getMandalsByDistrict,
  getVillagesByMandal,
} from '@/lib/india-locations';
import { Search, Loader2 } from 'lucide-react';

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

  const districts = getDistrictsByState(value.state);
  const mandals = getMandalsByDistrict(value.state, value.district);
  const villages = getVillagesByMandal(value.state, value.district, value.mandal);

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
        setPinMsg(data.error || 'PIN lookup failed. You can enter address manually.');
      } else {
        onChange({
          ...value,
          state: data.state || value.state,
          district: data.district || value.district,
          mandal: data.mandal || value.mandal,
          village: data.village || value.village,
        });
        setPinMsg(`Found: ${data.village}, ${data.district}, ${data.state}`);
      }
    } catch {
      setPinMsg('Network error during PIN lookup. Enter manually.');
    } finally {
      setLookingUp(false);
    }
  }

  return (
    <div className="space-y-3">
      {/* PIN Code + Lookup */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">PIN Code *</label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={value.pinCode}
              onChange={(e) => onChange({ ...value, pinCode: e.target.value.replace(/\D/g, '') })}
              placeholder="e.g. 515001"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              required
            />
            <button
              type="button"
              onClick={handlePinLookup}
              disabled={lookingUp}
              className="px-3 py-2 bg-slate-800 text-white rounded-lg text-xs font-medium hover:bg-slate-700 disabled:opacity-50 flex items-center gap-1 shrink-0"
            >
              {lookingUp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              Lookup
            </button>
          </div>
          {pinMsg && <p className="text-xs text-slate-500 mt-1">{pinMsg}</p>}
        </div>

        {/* State */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">State *</label>
          <input
            list="india-states-list"
            value={value.state}
            onChange={(e) =>
              onChange({ ...value, state: e.target.value, district: '', mandal: '', village: '' })
            }
            placeholder="Select or type State"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            required
          />
          <datalist id="india-states-list">
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st} />
            ))}
          </datalist>
        </div>
      </div>

      {/* District, Mandal, Village */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">District *</label>
          <input
            list="india-districts-list"
            value={value.district}
            onChange={(e) =>
              onChange({ ...value, district: e.target.value, mandal: '', village: '' })
            }
            placeholder="Select or type District"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            required
          />
          <datalist id="india-districts-list">
            {districts.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Mandal / Taluk</label>
          <input
            list="india-mandals-list"
            value={value.mandal}
            onChange={(e) => onChange({ ...value, mandal: e.target.value, village: '' })}
            placeholder="Select or type Mandal"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <datalist id="india-mandals-list">
            {mandals.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Village / City</label>
          <input
            list="india-villages-list"
            value={value.village}
            onChange={(e) => onChange({ ...value, village: e.target.value })}
            placeholder="Select or type Village/City"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <datalist id="india-villages-list">
            {villages.map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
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
    </div>
  );
}
