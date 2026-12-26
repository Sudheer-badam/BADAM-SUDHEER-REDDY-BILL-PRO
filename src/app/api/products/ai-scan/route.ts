import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { isValidBarcode, parseProductLabelText } from '@/lib/label-parser';

function parseGeminiJson(rawText: string) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function resolveGeminiKey(userId: string, shopId?: string): Promise<string> {
  const envKey = process.env.GEMINI_API_KEY?.trim() || '';
  if (envKey) return envKey;

  const shopSetting = await prisma.shopSettings.findFirst({
    where: {
      geminiApiKey: { not: null },
      shop: {
        ownerId: userId,
        ...(shopId ? { id: shopId } : {}),
      },
    },
    select: { geminiApiKey: true },
  });
  return shopSetting?.geminiApiKey?.trim() || '';
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const shopId = (searchParams.get('shopId') ?? '').trim();
  const key = await resolveGeminiKey(user.id, shopId);
  return NextResponse.json({ hasAiKey: Boolean(key) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const shopId = typeof body.shopId === 'string' ? body.shopId.trim() : '';
    const singleImage = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const imageList: string[] = Array.isArray(body.images)
      ? body.images.filter((v: unknown): v is string => typeof v === 'string' && v.length > 20)
      : singleImage
      ? [singleImage]
      : [];
    const ocrText = typeof body.ocrText === 'string' ? body.ocrText : '';

    const geminiKey = await resolveGeminiKey(user.id, shopId);
    let aiError = '';

    if (geminiKey && imageList.length > 0) {
      const imageParts = imageList.slice(0, 2).map((img) => {
        const cleanBase64 = img.includes(',') ? img.split(',')[1] : img;
        const mimeMatch = img.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
        const mimeType = mimeMatch?.[1] || 'image/jpeg';
        return { inline_data: { mime_type: mimeType, data: cleanBase64 } };
      });

      const prompt = `You are inspecting retail product photos (front and/or back label) for an Indian shop inventory system.
Read ONLY what is actually visible across ALL provided images — do not guess or invent any unreadable batch codes, dates, prices, or barcode digits. Return empty string if a text field is not clearly readable.
Return ONLY valid JSON with these exact keys:
{
  "brand": "Company or brand name e.g. Pears, Dabur, Cipla, Samsung (empty string if not visible)",
  "name": "Product name & variant e.g. Pure & Gentle Body Wash Glow (empty string if not visible)",
  "weight": "Net weight / volume / pack size as printed e.g. 250 ml, 500 g, 1 kg, 10 pcs (empty string if not visible)",
  "category": "One short category: Personal Care, Medicines, Groceries, Snacks, Beverages, Household, Fertilizers, Electronics, or General",
  "sellingPrice": number or null (MRP / retail price in INR, digits only),
  "batchCode": "Batch No / Lot No (empty string if not clearly visible)",
  "mfgDate": "Manufacturing or packed date as printed e.g. 08/2026 or AUG 2026 (empty string if not clearly visible)",
  "expDate": "Expiry / Use Before / Best Before as printed e.g. 07/2028 or 24 Months from Mfg (empty string if not clearly visible)",
  "barcode": "Barcode digits if clearly readable (empty string if not clearly readable)",
  "description": "Short 1-line summary of product specs/contents"
}`;

      const models = [
        'gemini-3.6-flash',
        'gemini-3.5-flash',
        'gemini-3.5-flash-lite',
        'gemini-3.8-flash',
        'gemini-3-flash-preview',
        'gemini-flash-lite-latest',
      ];
      for (const model of models) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 9000);
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
              geminiKey
            )}`,
            {
              method: 'POST',
              signal: controller.signal,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }, ...imageParts] }],
                generationConfig: {
                  responseMimeType: 'application/json',
                  temperature: 0,
                },
              }),
            }
          );

          if (res.ok) {
            const data = await res.json();
            const parts: Array<{ text?: string; thought?: boolean }> =
              data?.candidates?.[0]?.content?.parts || [];
            const rawJson =
              parts.find((p) => !p.thought && typeof p.text === 'string')?.text ||
              parts[parts.length - 1]?.text;
            if (rawJson) {
              const parsed = parseGeminiJson(rawJson);
              const rawBarcode = String(parsed.barcode || '').replace(/\D/g, '');
              return NextResponse.json({
                engine: 'Gemini Vision AI',
                modelUsed: model,
                hasAiKey: true,
                fields: {
                  brand: String(parsed.brand || '').trim(),
                  name: String(parsed.name || '').trim(),
                  weight: String(parsed.weight || '').trim(),
                  category: String(parsed.category || 'General').trim(),
                  sellingPrice:
                    typeof parsed.sellingPrice === 'number' && parsed.sellingPrice > 0
                      ? parsed.sellingPrice
                      : null,
                  batchCode: String(parsed.batchCode || '').trim(),
                  mfgDate: String(parsed.mfgDate || '').trim(),
                  expDate: String(parsed.expDate || '').trim(),
                  barcode: isValidBarcode(rawBarcode) ? rawBarcode : '',
                  description: String(parsed.description || '').trim(),
                },
              });
            }
          } else {
            const errJson = await res.json().catch(() => null);
            aiError = errJson?.error?.message || `Gemini API returned ${res.status}`;
          }
        } catch (e) {
          aiError = e instanceof Error ? e.message : 'Gemini request failed';
          console.warn(`Gemini Vision (${model}) fallback:`, e);
        } finally {
          clearTimeout(timer);
        }
      }
    }

    if (ocrText.trim()) {
      const fields = parseProductLabelText(ocrText);
      return NextResponse.json({
        engine: 'Smart Label OCR',
        hasAiKey: Boolean(geminiKey),
        aiError: aiError || undefined,
        fields,
      });
    }

    return NextResponse.json({
      engine: 'none',
      hasAiKey: Boolean(geminiKey),
      aiError: aiError || undefined,
      needsClientOcr: true,
      fields: parseProductLabelText(''),
    });
  } catch (err) {
    console.error('AI scan error:', err);
    return NextResponse.json({ error: 'Failed to scan product image.' }, { status: 500 });
  }
}
