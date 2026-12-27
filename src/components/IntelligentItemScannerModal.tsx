'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { Html5Qrcode } from 'html5-qrcode';
import { createWorker, PSM } from 'tesseract.js';
import { isValidBarcode, parseProductLabelText } from '@/lib/label-parser';
import { notifyStockChanged } from '@/components/LiveStockMiniScreen';
import {
  X,
  Upload,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';

export interface IntelligentScannedProduct {
  brand: string;
  name: string;
  weight: string;
  category: string;
  sellingPrice: number;
  purchasePrice: number;
  gstPercentage: number;
  batchCode: string;
  mfgDate: string;
  expDate: string;
  barcode: string;
  sku: string;
  description: string;
  stockQuantity: number;
  minStockAlert: number;
}

interface Props {
  open: boolean;
  shopId: string;
  onClose: () => void;
  onApplyToForm: (data: IntelligentScannedProduct) => void;
  onProductSaved: () => void;
}

const EMPTY_FORM: IntelligentScannedProduct = {
  brand: '',
  name: '',
  weight: '',
  category: 'General',
  sellingPrice: 0,
  purchasePrice: 0,
  gstPercentage: 18,
  batchCode: '',
  mfgDate: '',
  expDate: '',
  barcode: '',
  sku: '',
  description: '',
  stockQuantity: 10,
  minStockAlert: 5,
};

async function loadHtmlImage(dataUrl: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

/**
 * Produces an upscaled, sharpened, local-contrast-boosted grayscale image
 * so small batch codes, dates, and dark ink on translucent labels read crisply.
 */
async function preprocessImageForOcr(dataUrl: string): Promise<string> {
  const img = await loadHtmlImage(dataUrl);
  if (!img) return dataUrl;

  const scale = img.width < 1500 ? 1500 / img.width : 1;
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;

  ctx.filter = 'grayscale(1) contrast(1.45) brightness(1.05)';
  ctx.drawImage(img, 0, 0, width, height);
  ctx.filter = 'none';

  try {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    // Percentile-trimmed stretch (2nd to 98th percentile) avoids specular glare ruining contrast
    const hist = new Uint32Array(256);
    const lums = new Uint8Array(data.length / 4);
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      const lum = data[i];
      lums[j] = lum;
      hist[lum]++;
    }
    const total = lums.length;
    let acc = 0;
    let low = 0;
    let high = 255;
    for (let v = 0; v < 256; v++) {
      acc += hist[v];
      if (acc >= total * 0.02) {
        low = v;
        break;
      }
    }
    acc = 0;
    for (let v = 255; v >= 0; v--) {
      acc += hist[v];
      if (acc >= total * 0.02) {
        high = v;
        break;
      }
    }
    const range = Math.max(25, high - low);
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      const norm = Math.min(255, Math.max(0, Math.round(((lums[j] - low) * 255) / range)));
      data[i] = norm;
      data[i + 1] = norm;
      data[i + 2] = norm;
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return dataUrl;
  }
}

async function scanCanvasWithHtml5Qrcode(canvas: HTMLCanvasElement): Promise<string> {
  try {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!blob) return '';
    const file = new File([blob], 'crop.jpg', { type: 'image/jpeg' });
    const scanner = new Html5Qrcode('intelligent-scan-barcode-tmp', { verbose: false });
    try {
      const decoded = await scanner.scanFile(file, false);
      return decoded.trim();
    } finally {
      try {
        await scanner.clear();
      } catch {
        // ignore
      }
    }
  } catch {
    return '';
  }
}

async function rotateDataUrl(dataUrl: string, degrees: 90 | 270): Promise<string> {
  const img = await loadHtmlImage(dataUrl);
  if (!img) return dataUrl;
  const canvas = document.createElement('canvas');
  canvas.width = img.height;
  canvas.height = img.width;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  return canvas.toDataURL('image/png');
}

async function decodeBarcodeFromDataUrl(dataUrl: string): Promise<string> {
  const img = await loadHtmlImage(dataUrl);
  if (!img) return '';

  // 1. Hardware-accelerated BarcodeDetector when available (Chrome/Edge/Android)
  const BarcodeDetectorCtor = (
    window as unknown as {
      BarcodeDetector?: new (opts?: { formats?: string[] }) => {
        detect: (source: CanvasImageSource) => Promise<Array<{ rawValue?: string }>>;
      };
    }
  ).BarcodeDetector;

  if (BarcodeDetectorCtor) {
    try {
      const detector = new BarcodeDetectorCtor({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'],
      });
      const results = await detector.detect(img);
      const valid = results.find((r) => r.rawValue && isValidBarcode(r.rawValue));
      if (valid?.rawValue) return valid.rawValue.trim();
    } catch {
      // fall through to Html5Qrcode crops
    }
  }

  // 2. Multi-region + rotated Html5Qrcode passes (0, bottom half, 90, 270 deg)
  const regions: Array<{ sx: number; sy: number; sw: number; sh: number; rotateDeg: 0 | 90 | 270 }> = [
    { sx: 0, sy: 0, sw: img.width, sh: img.height, rotateDeg: 0 },
    { sx: 0, sy: Math.round(img.height * 0.45), sw: img.width, sh: Math.round(img.height * 0.55), rotateDeg: 0 },
    { sx: 0, sy: 0, sw: img.width, sh: img.height, rotateDeg: 90 },
    { sx: 0, sy: 0, sw: img.width, sh: img.height, rotateDeg: 270 },
  ];

  for (const r of regions) {
    const canvas = document.createElement('canvas');
    canvas.width = r.rotateDeg ? r.sh : r.sw;
    canvas.height = r.rotateDeg ? r.sw : r.sh;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    if (r.rotateDeg) {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((r.rotateDeg * Math.PI) / 180);
      ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, -r.sw / 2, -r.sh / 2, r.sw, r.sh);
    } else {
      ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, r.sw, r.sh);
    }

    const decoded = await scanCanvasWithHtml5Qrcode(canvas);
    if (decoded && isValidBarcode(decoded)) {
      return decoded;
    }
  }

  return '';
}

export function IntelligentItemScannerModal({
  open,
  shopId,
  onClose,
  onApplyToForm,
  onProductSaved,
}: Props) {
  const stockInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<'shot1' | 'shot2' | 'review'>('shot1');
  const [remoteToken, setRemoteToken] = useState('');
  const [remoteQrDataUrl, setRemoteQrDataUrl] = useState('');
  const lastRemoteShot1Ref = useRef('');
  const lastRemoteShot2Ref = useRef('');
  const shot1ImageRef = useRef('');
  const shot2ImageRef = useRef('');
  const pollBusyRef = useRef(false);
  const [shot1Image, setShot1Image] = useState('');
  const [shot2Image, setShot2Image] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState('');
  const [engineUsed, setEngineUsed] = useState('');
  const [hasAiKey, setHasAiKey] = useState(true);
  const [aiErrorMsg, setAiErrorMsg] = useState('');
  const [inlineKeyInput, setInlineKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [rawOcrText, setRawOcrText] = useState('');
  const [camError, setCamError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState<IntelligentScannedProduct>(EMPTY_FORM);

  const isCameraStep = step === 'shot1' || step === 'shot2';

  useEffect(() => {
    if (!open || !shopId) return;
    fetch(`/api/products/ai-scan?shopId=${encodeURIComponent(shopId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.hasAiKey === 'boolean') setHasAiKey(d.hasAiKey);
      })
      .catch(() => undefined);
  }, [open, shopId]);

  useEffect(() => {
    if (!open || !isCameraStep || !shopId) return;

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    async function initPhoneSession() {
      try {
        let tokenToUse = remoteToken;
        if (!tokenToUse) {
          const res = await fetch('/api/products/remote-scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ shopId }),
          });
          const data = await res.json();
          if (!res.ok || !data.token) {
            setCamError(data.error || 'Failed to generate Phone QR link.');
            return;
          }
          tokenToUse = data.token;
          if (cancelled) return;
          setRemoteToken(tokenToUse);
          const link = `${window.location.origin}/mobile-scan/${tokenToUse}`;
          const qr = await QRCode.toDataURL(link, { width: 240, margin: 1 });
          if (!cancelled) setRemoteQrDataUrl(qr);
        }

        pollTimer = setInterval(async () => {
          if (cancelled || !tokenToUse || pollBusyRef.current) return;
          pollBusyRef.current = true;
          try {
            const pRes = await fetch(`/api/products/remote-scan?token=${encodeURIComponent(tokenToUse)}`);
            if (!pRes.ok) return;
            const pData = await pRes.json();
            if (pData.hasShot1 && pData.shot1DataUrl && pData.shot1DataUrl !== lastRemoteShot1Ref.current) {
              lastRemoteShot1Ref.current = pData.shot1DataUrl;
              shot1ImageRef.current = pData.shot1DataUrl;
              setShot1Image(pData.shot1DataUrl);
              await extractFieldsFromImage(pData.shot1DataUrl, 'shot1');
            }
            if (pData.hasShot2 && pData.shot2DataUrl && pData.shot2DataUrl !== lastRemoteShot2Ref.current) {
              lastRemoteShot2Ref.current = pData.shot2DataUrl;
              shot2ImageRef.current = pData.shot2DataUrl;
              setShot2Image(pData.shot2DataUrl);
              await extractFieldsFromImage(pData.shot2DataUrl, 'shot2');
            }
          } catch {
            // ignore transient polling error
          } finally {
            pollBusyRef.current = false;
          }
        }, 2000);
      } catch {
        if (!cancelled) setCamError('Unable to connect Phone Camera Sync.');
      }
    }

    initPhoneSession();
    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [open, isCameraStep, shopId, remoteToken]);

  useEffect(() => {
    if (!open) {
      setStep('shot1');
      setRemoteToken('');
      setRemoteQrDataUrl('');
      lastRemoteShot1Ref.current = '';
      lastRemoteShot2Ref.current = '';
      shot1ImageRef.current = '';
      shot2ImageRef.current = '';
      pollBusyRef.current = false;
      setShot1Image('');
      setShot2Image('');
      setScanProgress('');
      setHasAiKey(true);
      setAiErrorMsg('');
      setInlineKeyInput('');
      setRawOcrText('');
      setCamError('');
      setSaveError('');
      setEngineUsed('');
      setForm(EMPTY_FORM);
    }
  }, [open]);

  async function extractFieldsFromImage(dataUrl: string, targetShot: 'shot1' | 'shot2') {
    setScanning(true);
    setScanProgress(
      targetShot === 'shot1'
        ? 'Scanning Shot 1 (Company, Model & Size)...'
        : 'Scanning Shot 2 (Batch, Mfg Date, Exp Date & Price)...'
    );
    setSaveError('');
    setCamError('');

    try {
      const latestShot1 = shot1ImageRef.current || shot1Image;
      const imagesPayload =
        targetShot === 'shot2' && latestShot1 ? [latestShot1, dataUrl] : [dataUrl];

      let aiData: {
        engine?: string;
        hasAiKey?: boolean;
        aiError?: string;
        needsClientOcr?: boolean;
        fields?: {
          brand?: string;
          name?: string;
          weight?: string;
          category?: string;
          sellingPrice?: number | null;
          batchCode?: string;
          mfgDate?: string;
          expDate?: string;
          barcode?: string;
          description?: string;
        };
      } | null = null;

      try {
        const aiRes = await fetch('/api/products/ai-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shopId,
            imageBase64: dataUrl,
            images: imagesPayload,
          }),
        });
        if (aiRes.ok) {
          aiData = await aiRes.json();
        }
      } catch {
        aiData = null;
      }

      if (typeof aiData?.hasAiKey === 'boolean') {
        setHasAiKey(aiData.hasAiKey);
      }
      setAiErrorMsg(aiData?.aiError || '');

      let fields = aiData?.fields ? { ...aiData.fields } : undefined;
      let engine = aiData?.engine && aiData.engine !== 'none' ? aiData.engine : '';

      const shouldRunLocalFallback =
        !aiData ||
        aiData.needsClientOcr ||
        (!fields?.brand && !fields?.name && !fields?.batchCode && !fields?.sellingPrice);

      let catalogMatched = false;

      if (shouldRunLocalFallback) {
        setScanProgress('Scanning barcode & reading label text...');

        const detectedBarcode = await decodeBarcodeFromDataUrl(dataUrl);
        let ocrCombinedText = '';
        let worker: Awaited<ReturnType<typeof createWorker>> | null = null;

        try {
          const enhancedUrl = await preprocessImageForOcr(dataUrl);
          worker = await createWorker('eng', 1, {
            logger: (m) => {
              if (m.status === 'recognizing text') {
                setScanProgress(`Reading label text: ${Math.round(m.progress * 100)}%`);
              }
            },
          });
          await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
          const sparsePass = await worker.recognize(enhancedUrl);
          ocrCombinedText = sparsePass.data.text || '';

          let preliminary = parseProductLabelText(ocrCombinedText);
          if (!preliminary.brand && !preliminary.barcode && !detectedBarcode) {
            setScanProgress('Checking rotated label orientation...');
            const rotated270 = await rotateDataUrl(enhancedUrl, 270);
            const rot270Pass = await worker.recognize(rotated270);
            ocrCombinedText = `${ocrCombinedText}\n${rot270Pass.data.text || ''}`.trim();
            preliminary = parseProductLabelText(ocrCombinedText);

            if (!preliminary.brand && ocrCombinedText.length < 50) {
              const rotated90 = await rotateDataUrl(enhancedUrl, 90);
              const rot90Pass = await worker.recognize(rotated90);
              ocrCombinedText = `${ocrCombinedText}\n${rot90Pass.data.text || ''}`.trim();
            }
          }
        } catch (ocrErr) {
          console.warn('Browser OCR warning:', ocrErr);
        } finally {
          if (worker) {
            try {
              await worker.terminate();
            } catch {
              // ignore terminate error
            }
          }
        }

        if (ocrCombinedText.trim()) {
          setRawOcrText((prev) =>
            prev ? `${prev}\n--- Shot ${targetShot === 'shot1' ? '1' : '2'} ---\n${ocrCombinedText.trim()}` : ocrCombinedText.trim()
          );
        }

        const parsedLocal = parseProductLabelText(ocrCombinedText);
        if (detectedBarcode) {
          parsedLocal.barcode = detectedBarcode;
        }
        fields = {
          brand: fields?.brand || parsedLocal.brand,
          name: fields?.name || parsedLocal.name,
          weight: fields?.weight || parsedLocal.weight,
          category:
            fields?.category && fields.category !== 'General' ? fields.category : parsedLocal.category,
          sellingPrice: fields?.sellingPrice || parsedLocal.sellingPrice,
          batchCode: fields?.batchCode || parsedLocal.batchCode,
          mfgDate: fields?.mfgDate || parsedLocal.mfgDate,
          expDate: fields?.expDate || parsedLocal.expDate,
          barcode: fields?.barcode || parsedLocal.barcode,
          description: fields?.description || parsedLocal.description,
        };
        if (!engine) {
          engine = detectedBarcode ? 'Barcode + Label OCR' : 'Smart Label OCR';
        }
      }

      // Whenever a GS1-valid barcode is found and we aren't already using Gemini Vision AI,
      // prefer verified catalog brand/name/category over noisy OCR line guesses.
      if (fields?.barcode && engine !== 'Gemini Vision AI') {
        try {
          setScanProgress('Looking up barcode details online...');
          const bRes = await fetch(`/api/products/lookup-barcode?code=${encodeURIComponent(fields.barcode)}`);
          const bData = await bRes.json();
          if (bData?.found) {
            catalogMatched = true;
            if (bData.brand) fields.brand = bData.brand;
            if (bData.name) fields.name = bData.name;
            if (bData.weight) fields.weight = bData.weight;
            if (bData.category && bData.category !== 'General') {
              fields.category = bData.category;
            }
            engine = engine ? `${engine} + Online Catalog` : 'Online Catalog';
          }
        } catch {
          // ignore barcode lookup error
        }
      } else if (fields && (!fields.name || fields.name.length < 4) && fields.brand && engine !== 'Gemini Vision AI') {
        try {
          const query = `${fields.brand} ${fields.name || ''}`.trim();
          const qRes = await fetch(`/api/products/lookup-barcode?q=${encodeURIComponent(query)}`);
          const qData = await qRes.json();
          if (qData?.found && qData.name?.toLowerCase().includes(fields.brand.toLowerCase())) {
            catalogMatched = true;
            if (qData.brand) fields.brand = qData.brand;
            if (qData.name) fields.name = qData.name;
            if (qData.weight) fields.weight = qData.weight;
            if (qData.category && qData.category !== 'General') {
              fields.category = qData.category;
            }
            if (qData.barcode && !fields.barcode) fields.barcode = qData.barcode;
          }
        } catch {
          // ignore query lookup error
        }
      }

      setForm((prev) => {
        const preferIncomingIdentity =
          targetShot === 'shot1' || engine === 'Gemini Vision AI' || catalogMatched;
        const mergedBrand = preferIncomingIdentity
          ? fields?.brand || prev.brand
          : prev.brand || fields?.brand || '';
        const mergedName = preferIncomingIdentity
          ? fields?.name || prev.name
          : prev.name || fields?.name || '';
        const mergedBarcode = fields?.barcode || prev.barcode || '';
        const mergedSku =
          prev.sku && !prev.sku.startsWith('PRD-')
            ? prev.sku
            : mergedBarcode ||
            `${(mergedBrand || 'PRD').replace(/[^A-Z0-9]/gi, '').slice(0, 3).toUpperCase() || 'PRD'}-${Date.now()
              .toString()
              .slice(-5)}`;

        return {
          ...prev,
          brand: mergedBrand,
          name: mergedName,
          weight: fields?.weight || prev.weight,
          category:
            fields?.category && fields.category !== 'General' ? fields.category : prev.category,
          sellingPrice:
            typeof fields?.sellingPrice === 'number' && fields.sellingPrice > 0
              ? fields.sellingPrice
              : prev.sellingPrice,
          batchCode: fields?.batchCode || prev.batchCode,
          mfgDate: fields?.mfgDate || prev.mfgDate,
          expDate: fields?.expDate || prev.expDate,
          barcode: mergedBarcode,
          sku: mergedSku,
          description: fields?.description || prev.description || '',
        };
      });

      setEngineUsed(engine || 'Smart Scan');

      if (targetShot === 'shot1') {
        setStep('shot2');
      } else {
        setStep('review');
        setTimeout(() => stockInputRef.current?.focus(), 150);
      }
    } catch {
      setCamError('Could not scan the photo cleanly. Please retake or upload a clearer photo.');
    } finally {
      setScanning(false);
      setScanProgress('');
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (step !== 'shot1' && step !== 'shot2') return;
    const file = e.target.files?.[0];
    if (!file) return;
    const currentShot = step;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (currentShot === 'shot1') {
          shot1ImageRef.current = reader.result;
          setShot1Image(reader.result);
        } else {
          shot2ImageRef.current = reader.result;
          setShot2Image(reader.result);
        }
        extractFieldsFromImage(reader.result, currentShot);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  async function handleSaveInlineAiKey(e: React.FormEvent) {
    e.preventDefault();
    const cleanedKey = inlineKeyInput.trim();
    if (!cleanedKey || !shopId) return;
    setSavingKey(true);
    setAiErrorMsg('');
    try {
      const res = await fetch(`/api/shops/${shopId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geminiApiKey: cleanedKey }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        setAiErrorMsg(d?.error || 'Could not save Gemini API key.');
        return;
      }
      setHasAiKey(true);
      setInlineKeyInput('');

      const targetImg = shot2ImageRef.current || shot2Image || shot1ImageRef.current || shot1Image;
      if (targetImg) {
        await extractFieldsFromImage(
          targetImg,
          shot2ImageRef.current || shot2Image ? 'shot2' : 'shot1'
        );
      }
    } catch {
      setAiErrorMsg('Network error saving Gemini API key.');
    } finally {
      setSavingKey(false);
    }
  }

  async function handleDirectSave(e: React.FormEvent) {
    e.preventDefault();
    setSaveError('');
    setSaving(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId,
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || 'Failed to save product.');
      } else {
        onProductSaved();
        notifyStockChanged();
        onClose();
      }
    } catch {
      setSaveError('Network error while saving product.');
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 print:hidden">
      <div id="intelligent-scan-barcode-tmp" className="hidden" />
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-slate-950 via-indigo-950 to-blue-950 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-semibold">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span>Intelligent 2-Shot AI Camera Scanner</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Step Progress Indicator */}
        <div className="px-5 pt-4 flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setStep('shot1')}
            className={`px-3 py-1.5 rounded-lg font-semibold border ${step === 'shot1'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : shot1Image
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
          >
            1. Front (Company &amp; Model)
          </button>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <button
            type="button"
            onClick={() => setStep('shot2')}
            className={`px-3 py-1.5 rounded-lg font-semibold border ${step === 'shot2'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : shot2Image
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
          >
            2. Back (Batch, Mfg, Exp &amp; Price)
          </button>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <button
            type="button"
            onClick={() => {
              setStep('review');
              setTimeout(() => stockInputRef.current?.focus(), 150);
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold border ${step === 'review'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
          >
            3. Stock Qty &amp; Save
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isCameraStep && (
            <div className="space-y-4">
              {step === 'shot1' ? (
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
                  <strong>Shot 1 — Front of Product:</strong> On your phone, take a clear photo showing{' '}
                  <strong>Company / Brand, Product Name / Model &amp; Quantity/Size</strong>.
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div>
                    <strong>Shot 2 — Back / Label Side:</strong> On your phone, take a clear photo showing{' '}
                    <strong>Batch Code, Mfg Date, Exp Date &amp; MRP Price</strong>.
                  </div>
                  {(form.brand || form.name) && (
                    <div className="text-emerald-800 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Shot 1 Captured: {form.brand} {form.name}
                    </div>
                  )}
                </div>
              )}

              <div className="p-6 rounded-2xl bg-slate-50 border border-indigo-200 flex flex-col items-center justify-center relative">
                <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs relative">
                  {remoteQrDataUrl ? (
                    <img src={remoteQrDataUrl} alt="Scan QR" className="w-52 h-52" />
                  ) : (
                    <div className="w-52 h-52 flex items-center justify-center text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                  )}
                  {scanning && (
                    <div className="absolute inset-0 bg-white/85 rounded-2xl flex flex-col items-center justify-center gap-2 text-indigo-700">
                      <Loader2 className="w-8 h-8 animate-spin" />
                      {scanProgress && <span className="text-xs font-semibold text-center px-2">{scanProgress}</span>}
                    </div>
                  )}
                </div>
              </div>

              {camError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  {camError}
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 justify-end">
                <label className="py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer flex items-center justify-center gap-2">
                  <Upload className="w-3.5 h-3.5 text-indigo-600" />
                  Upload Saved Photo ({step === 'shot1' ? 'Shot 1' : 'Shot 2'})
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
                {step === 'shot1' ? (
                  <button
                    type="button"
                    onClick={() => setStep('shot2')}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Skip to Shot 2
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setStep('review');
                      setTimeout(() => stockInputRef.current?.focus(), 150);
                    }}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Skip to Review
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 'review' && (
            <form onSubmit={handleDirectSave} className="space-y-4">
              {Boolean(form.brand || form.name || form.batchCode || form.sellingPrice > 0) ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Scanned ({engineUsed || '2-Shot Camera'}) — Verify &amp; enter Stock Quantity
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setStep('shot1')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 font-medium"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retake Shot 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('shot2')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 font-medium"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retake Shot 2
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    {hasAiKey
                      ? `Could not extract details cleanly (${aiErrorMsg || engineUsed || 'OCR'}).`
                      : 'Offline OCR cannot read rotated/glossy wrappers reliably — enable AI Vision below.'}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setStep('shot1')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 font-medium"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retake Shot 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('shot2')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 font-medium"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retake Shot 2
                    </button>
                  </div>
                </div>
              )}

              {!hasAiKey && shopId && (
                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-xs">
                  <div className="font-semibold text-indigo-950">
                    Paste Free Google Gemini API Key (1-Time Setup — Auto-Re-Scans These Photos):
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="password"
                      value={inlineKeyInput}
                      onChange={(e) => setInlineKeyInput(e.target.value)}
                      placeholder="Paste Gemini Key (AIza...) from aistudio.google.com/apikey"
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={handleSaveInlineAiKey}
                      disabled={savingKey || !inlineKeyInput.trim() || scanning}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                    >
                      {(savingKey || scanning) && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Save &amp; AI Re-Scan
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-2">
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-700 underline font-semibold"
                    >
                      Get free key at aistudio.google.com/apikey
                    </a>
                    <span>• Or configure later in</span>
                    <Link href={`/shops/${shopId}`} onClick={onClose} className="font-semibold underline text-slate-800">
                      Shop Settings
                    </Link>
                  </div>
                </div>
              )}

              {aiErrorMsg && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-medium">
                  AI Vision error: {aiErrorMsg}
                </div>
              )}

              {rawOcrText && (
                <details className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <summary className="cursor-pointer font-medium text-slate-700">
                    View raw text detected from photos
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap text-[11px] font-mono text-slate-700 max-h-28 overflow-y-auto">
                    {rawOcrText}
                  </pre>
                </details>
              )}

              {(shot1Image || shot2Image) && (
                <div className="flex gap-3">
                  {shot1Image && (
                    <div className="text-center">
                      <img src={shot1Image} alt="Shot 1 Front" className="h-16 w-24 object-cover rounded-lg border border-slate-300" />
                      <div className="text-[10px] text-slate-500 mt-0.5">Shot 1 (Front)</div>
                    </div>
                  )}
                  {shot2Image && (
                    <div className="text-center">
                      <img src={shot2Image} alt="Shot 2 Back" className="h-16 w-24 object-cover rounded-lg border border-slate-300" />
                      <div className="text-[10px] text-slate-500 mt-0.5">Shot 2 (Label)</div>
                    </div>
                  )}
                </div>
              )}

              {saveError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                  {saveError}
                </div>
              )}

              {/* Highlighted Stock Quantity Entry */}
              <div className="p-4 rounded-xl bg-indigo-50/80 border-2 border-indigo-300 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-sm font-bold text-indigo-950">
                    Stock Quantity * (Enter Arriving Units)
                  </label>
                  <p className="text-xs text-indigo-700">How many units are you adding to inventory?</p>
                </div>
                <input
                  ref={stockInputRef}
                  type="number"
                  min={0}
                  value={form.stockQuantity}
                  onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })}
                  className="w-full rounded-xl border-2 border-indigo-400 bg-white px-4 py-2.5 text-base font-bold text-slate-900"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Company / Brand *</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Product Name / Model *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Weight / Size</label>
                  <input
                    type="text"
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    placeholder="e.g. 250 ml, 500 g"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Batch Code</label>
                  <input
                    type="text"
                    value={form.batchCode}
                    onChange={(e) => setForm({ ...form, batchCode: e.target.value })}
                    placeholder="e.g. BT2409A"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Mfg Date</label>
                  <input
                    type="text"
                    value={form.mfgDate}
                    onChange={(e) => setForm({ ...form, mfgDate: e.target.value })}
                    placeholder="e.g. 08/2026"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Exp Date</label>
                  <input
                    type="text"
                    value={form.expDate}
                    onChange={(e) => setForm({ ...form, expDate: e.target.value })}
                    placeholder="e.g. 07/2028"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Selling Price / MRP (₹) *</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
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
                    value={form.gstPercentage}
                    onChange={(e) => setForm({ ...form, gstPercentage: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">SKU / Code *</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    onApplyToForm(form);
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Copy to Form
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Product &amp; Stock
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
