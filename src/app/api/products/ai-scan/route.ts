import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { parseProductLabelText } from '@/lib/label-parser';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
    const ocrText = typeof body.ocrText === 'string' ? body.ocrText : '';

    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    if (geminiKey && imageBase64) {
      try {
        const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        const mimeMatch = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
        const mimeType = mimeMatch?.[1] || 'image/jpeg';

        const prompt = `Extract product packaging details from this image and return ONLY valid JSON with these exact keys:
{
  "brand": "Company or brand name (empty string if not visible)",
  "name": "Product name and model/pack size (empty string if not visible)",
  "category": "Short category like Medicines, Groceries, Electronics, Fertilizers, Personal Care, or General",
  "sellingPrice": number or null (MRP / retail price in INR, digits only),
  "batchCode": "Batch No / Lot No (empty string if not visible)",
  "mfgDate": "Manufacturing date as printed e.g. 08/2026 or 2026-08-12 (empty string if not visible)",
  "expDate": "Expiry / Best Before date as printed e.g. 07/2028 or 2028-07-11 (empty string if not visible)",
  "barcode": "Barcode digits if visible (empty string if not visible)",
  "description": "Short 1-line summary of product specs/contents"
}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            geminiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    { inline_data: { mime_type: mimeType, data: cleanBase64 } },
                  ],
                },
              ],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.1,
              },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawJson) {
            const parsed = JSON.parse(rawJson);
            return NextResponse.json({
              engine: 'Gemini Vision AI',
              fields: {
                brand: String(parsed.brand || '').trim(),
                name: String(parsed.name || '').trim(),
                category: String(parsed.category || 'General').trim(),
                sellingPrice:
                  typeof parsed.sellingPrice === 'number' && parsed.sellingPrice > 0
                    ? parsed.sellingPrice
                    : null,
                batchCode: String(parsed.batchCode || '').trim(),
                mfgDate: String(parsed.mfgDate || '').trim(),
                expDate: String(parsed.expDate || '').trim(),
                barcode: String(parsed.barcode || '').trim(),
                description: String(parsed.description || '').trim(),
              },
            });
          }
        }
      } catch (e) {
        console.warn('Gemini Vision scan fallback to OCR:', e);
      }
    }

    if (ocrText.trim()) {
      const fields = parseProductLabelText(ocrText);
      return NextResponse.json({
        engine: 'Smart Label OCR',
        fields,
      });
    }

    return NextResponse.json({
      engine: 'none',
      needsClientOcr: true,
      fields: parseProductLabelText(''),
    });
  } catch (err) {
    console.error('AI scan error:', err);
    return NextResponse.json({ error: 'Failed to scan product image.' }, { status: 500 });
  }
}
