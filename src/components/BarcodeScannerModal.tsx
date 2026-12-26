'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, X, Keyboard, Upload, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { pickPreferredCamera, savePreferredCamera } from '@/lib/camera-preferences';

interface BarcodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  onScan: (code: string) => { ok: boolean; message?: string } | void;
  title?: string;
  continuous?: boolean;
}

const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.CODE_93,
  Html5QrcodeSupportedFormats.ITF,
  Html5QrcodeSupportedFormats.CODABAR,
  Html5QrcodeSupportedFormats.QR_CODE,
];

export function BarcodeScannerModal({
  open,
  onClose,
  onScan,
  title = 'Scan Product Barcode',
  continuous = false,
}: BarcodeScannerModalProps) {
  const [mode, setMode] = useState<'camera' | 'manual'>('camera');
  const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [manualCode, setManualCode] = useState('');
  const [camError, setCamError] = useState('');
  const [scanStatus, setScanStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const containerId = 'barcode-reader-region';

  const stopScanner = async () => {
    const inst = scannerRef.current;
    if (inst) {
      try {
        if (inst.isScanning) {
          await inst.stop();
        }
        await inst.clear();
      } catch {
        // ignore cleanup errors
      }
      scannerRef.current = null;
    }
  };

  useEffect(() => {
    if (!open || mode !== 'camera') {
      stopScanner();
      return;
    }

    let cancelled = false;
    setCamError('');

    async function initCamera() {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (cancelled) return;
        if (!devices || devices.length === 0) {
          setCamError('No camera detected on this device. Use Manual Entry or upload a barcode image.');
          return;
        }
        setCameras(devices);
        const preferred =
          selectedCameraId && devices.some((d) => d.id === selectedCameraId)
            ? selectedCameraId
            : pickPreferredCamera(devices);
        if (preferred !== selectedCameraId) setSelectedCameraId(preferred);

        await stopScanner();
        if (cancelled) return;

        const html5QrCode = new Html5Qrcode(containerId, {
          formatsToSupport: SUPPORTED_FORMATS,
          verbose: false,
        });
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          preferred,
          {
            fps: 10,
            qrbox: { width: 260, height: 150 },
            aspectRatio: 1.5,
          },
          (decodedText) => {
            const now = Date.now();
            if (
              lastScanRef.current.code === decodedText &&
              now - lastScanRef.current.time < 1500
            ) {
              return;
            }
            lastScanRef.current = { code: decodedText, time: now };

            const result = onScan(decodedText);
            if (result && typeof result === 'object') {
              setScanStatus({ ok: result.ok, text: result.message || decodedText });
            } else {
              setScanStatus({ ok: true, text: `Scanned: ${decodedText}` });
            }

            if (!continuous) {
              stopScanner().then(onClose);
            }
          },
          () => {
            // ignore frame decode misses
          }
        );
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Unable to access camera.';
          setCamError(
            `${msg}. Ensure camera permission is allowed (HTTPS or localhost), or switch to Manual Entry.`
          );
        }
      }
    }

    initCamera();

    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [open, mode, selectedCameraId, refreshNonce]);

  async function handleFileScan(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCamError('');
    try {
      await stopScanner();
      const tempScanner = new Html5Qrcode(containerId, {
        formatsToSupport: SUPPORTED_FORMATS,
        verbose: false,
      });
      const decodedText = await tempScanner.scanFile(file, true);
      await tempScanner.clear();
      const result = onScan(decodedText);
      if (result && typeof result === 'object') {
        setScanStatus({ ok: result.ok, text: result.message || decodedText });
      } else {
        setScanStatus({ ok: true, text: `Scanned: ${decodedText}` });
      }
      if (!continuous) {
        onClose();
      }
    } catch {
      setCamError('Could not detect a valid barcode in the selected image. Try a clearer photo or Manual Entry.');
    } finally {
      e.target.value = '';
    }
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = manualCode.trim();
    if (!code) return;
    const result = onScan(code);
    if (result && typeof result === 'object') {
      setScanStatus({ ok: result.ok, text: result.message || code });
    } else {
      setScanStatus({ ok: true, text: `Entered: ${code}` });
    }
    setManualCode('');
    if (!continuous) {
      onClose();
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 print:hidden">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-semibold">
            <Camera className="w-5 h-5 text-emerald-400" />
            <span>{title}</span>
          </div>
          <button
            type="button"
            onClick={async () => {
              await stopScanner();
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher: Camera Scan vs Manual Entry */}
        <div className="p-4 border-b border-slate-100 flex gap-2 bg-slate-50">
          <button
            type="button"
            onClick={() => setMode('camera')}
            className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
              mode === 'camera'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Camera className="w-4 h-4" />
            Camera Scan
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
              mode === 'manual'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            Manual Barcode Entry
          </button>
        </div>

        <div className="p-5 space-y-4">
          {scanStatus && (
            <div
              className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
                scanStatus.ok
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}
            >
              {scanStatus.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{scanStatus.text}</span>
            </div>
          )}

          {mode === 'camera' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <select
                  value={selectedCameraId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedCameraId(nextId);
                    savePreferredCamera(cameras, nextId);
                  }}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                  aria-label="Select camera"
                >
                  {cameras.length === 0 ? (
                    <option value="">Detecting cameras...</option>
                  ) : (
                    cameras.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label || `Camera ${c.id.slice(0, 6)}`}
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCameraId('');
                    setRefreshNonce((n) => n + 1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 shrink-0"
                  title="Refresh after connecting mobile via USB data cable"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Detect USB Cam
                </button>
              </div>

              <div
                id={containerId}
                className="w-full min-h-[240px] rounded-xl overflow-hidden bg-slate-900 border border-slate-300 flex items-center justify-center"
              />

              {camError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  {camError}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
                  <Upload className="w-4 h-4 text-indigo-600" />
                  Upload Barcode Photo
                  <input type="file" accept="image/*" onChange={handleFileScan} className="hidden" />
                </label>
                <span className="text-[11px] text-slate-500">
                  {continuous ? 'Continuous scan active' : 'Point camera at barcode'}
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Type or USB-Scan Barcode / SKU
                </label>
                <input
                  type="text"
                  autoFocus
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="e.g. 8901234567890"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                Apply Barcode
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
