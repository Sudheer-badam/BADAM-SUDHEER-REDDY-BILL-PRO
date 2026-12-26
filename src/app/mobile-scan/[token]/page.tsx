'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Camera,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Upload,
  AlertCircle,
  Smartphone,
} from 'lucide-react';

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read photo'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxSide = 1600;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function MobileScanPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token || '';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shopName, setShopName] = useState('');
  const [hasShot1, setHasShot1] = useState(false);
  const [hasShot2, setHasShot2] = useState(false);
  const [shot1Preview, setShot1Preview] = useState('');
  const [shot2Preview, setShot2Preview] = useState('');
  const [uploadingShot, setUploadingShot] = useState<'shot1' | 'shot2' | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!token) return;
    async function checkLink() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/products/remote-scan/${encodeURIComponent(token)}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Mobile camera link is invalid or expired.');
        } else {
          setShopName(data.shopName || 'BILL PRO');
          setHasShot1(Boolean(data.hasShot1));
          setHasShot2(Boolean(data.hasShot2));
        }
      } catch {
        setError('Unable to reach server. Check internet or USB tethering connection.');
      } finally {
        setLoading(false);
      }
    }
    checkLink();
  }, [token]);

  async function handlePhotoSelected(shot: 'shot1' | 'shot2', file?: File) {
    if (!file || !token) return;
    setUploadingShot(shot);
    setError('');
    setStatusMessage('');
    try {
      const compressedDataUrl = await compressImageFile(file);
      const res = await fetch(`/api/products/remote-scan/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shot, imageDataUrl: compressedDataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed.');
      } else {
        if (shot === 'shot1') {
          setShot1Preview(compressedDataUrl);
          setHasShot1(true);
          setStatusMessage('Shot 1 sent to laptop! Now take Shot 2 (Back / Label).');
        } else {
          setShot2Preview(compressedDataUrl);
          setHasShot2(true);
          setStatusMessage('Shot 2 sent to laptop! Check your laptop to enter Stock Quantity.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process photo.');
    } finally {
      setUploadingShot(null);
    }
  }

  async function handleResetForNextItem() {
    if (!token) return;
    setUploadingShot('shot1');
    setError('');
    try {
      const res = await fetch(`/api/products/remote-scan/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shot: 'reset' }),
      });
      if (res.ok) {
        setHasShot1(false);
        setHasShot2(false);
        setShot1Preview('');
        setShot2Preview('');
        setStatusMessage('Ready for next product! Take Shot 1 (Front).');
      }
    } catch {
      setError('Could not reset session.');
    } finally {
      setUploadingShot(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-900 to-blue-900 px-5 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">Phone HD Camera Scanner</h1>
            <p className="text-xs text-indigo-200">
              {shopName ? `Connected to ${shopName} on Laptop` : 'BILL PRO Mobile Link'}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {loading ? (
            <div className="py-10 flex flex-col items-center gap-3 text-slate-300">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
              <p className="text-sm">Connecting to laptop session...</p>
            </div>
          ) : error && !shopName ? (
            <div className="p-4 rounded-xl bg-rose-950/70 border border-rose-700 text-rose-200 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
              <div>{error}</div>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-700 text-rose-200 text-xs">
                  {error}
                </div>
              )}

              {statusMessage && (
                <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {/* Step 1: Shot 1 */}
              <div
                className={`p-4 rounded-2xl border-2 space-y-3 ${
                  hasShot1
                    ? 'border-emerald-500/60 bg-emerald-950/25'
                    : 'border-indigo-500/70 bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                      Step 1 of 2
                    </span>
                    <h2 className="text-sm font-bold text-white">Front Photo (Company &amp; Model)</h2>
                  </div>
                  {hasShot1 && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                </div>

                {shot1Preview && (
                  <img
                    src={shot1Preview}
                    alt="Shot 1 Front"
                    className="w-full h-36 object-cover rounded-xl border border-slate-700"
                  />
                )}

                <div className="flex gap-2">
                  <label className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 active:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
                    {uploadingShot === 'shot1' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    {hasShot1 ? 'Retake Front' : 'Open Camera (Shot 1)'}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        handlePhotoSelected('shot1', f);
                      }}
                      className="hidden"
                      disabled={uploadingShot !== null}
                    />
                  </label>
                  <label className="py-3 px-3 rounded-xl bg-slate-700 text-xs font-medium flex items-center gap-1 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Gallery
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        handlePhotoSelected('shot1', f);
                      }}
                      className="hidden"
                      disabled={uploadingShot !== null}
                    />
                  </label>
                </div>
              </div>

              {/* Step 2: Shot 2 */}
              <div
                className={`p-4 rounded-2xl border-2 space-y-3 ${
                  hasShot2
                    ? 'border-emerald-500/60 bg-emerald-950/25'
                    : hasShot1
                    ? 'border-amber-400/80 bg-slate-800/90'
                    : 'border-slate-700 bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Step 2 of 2
                    </span>
                    <h2 className="text-sm font-bold text-white">
                      Back / Label (Batch, Mfg, Exp &amp; Price)
                    </h2>
                  </div>
                  {hasShot2 && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                </div>

                {shot2Preview && (
                  <img
                    src={shot2Preview}
                    alt="Shot 2 Back"
                    className="w-full h-36 object-cover rounded-xl border border-slate-700"
                  />
                )}

                <div className="flex gap-2">
                  <label className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 active:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
                    {uploadingShot === 'shot2' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    {hasShot2 ? 'Retake Back / Price' : 'Open Camera (Shot 2)'}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        handlePhotoSelected('shot2', f);
                      }}
                      className="hidden"
                      disabled={uploadingShot !== null}
                    />
                  </label>
                  <label className="py-3 px-3 rounded-xl bg-slate-700 text-xs font-medium flex items-center gap-1 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Gallery
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        handlePhotoSelected('shot2', f);
                      }}
                      className="hidden"
                      disabled={uploadingShot !== null}
                    />
                  </label>
                </div>
              </div>

              {(hasShot1 || hasShot2) && (
                <button
                  type="button"
                  onClick={handleResetForNextItem}
                  disabled={uploadingShot !== null}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Clear &amp; Scan Next Product
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
