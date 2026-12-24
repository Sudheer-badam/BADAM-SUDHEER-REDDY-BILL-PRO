import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface BarcodeLookupResult {
  found: boolean;
  source?: string;
  barcode: string;
  brand?: string;
  name?: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  sellingPrice?: number;
  purchasePrice?: number;
  gstPercentage?: number;
  priceSource?: string;
  googleSearchUrl?: string;
}

async function fetchWithTimeout(url: string, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'BadamSudheerReddyBillPro/1.0',
        Accept: 'application/json',
      },
      cache: 'no-store',
    });
  } finally {
    clearTimeout(timer);
  }
}

async function convertToInr(amount: number, currency: string): Promise<number> {
  const cur = currency.toUpperCase();
  if (cur === 'INR') return Math.round(amount * 100) / 100;
  try {
    const res = await fetchWithTimeout(`https://open.er-api.com/v6/latest/${encodeURIComponent(cur)}`, 3000);
    if (res.ok) {
      const fx = await res.json();
      const rate = fx?.rates?.INR;
      if (typeof rate === 'number' && rate > 0) {
        return Math.round(amount * rate);
      }
    }
  } catch {
    // fallback below
  }
  const fallbackRates: Record<string, number> = { USD: 85, EUR: 92, GBP: 108 };
  return Math.round(amount * (fallbackRates[cur] ?? 85));
}

async function tryOpenPrices(code: string): Promise<{ price: number; source: string } | null> {
  try {
    // First look for INR prices directly
    const resInr = await fetchWithTimeout(
      `https://prices.openfoodfacts.org/api/v1/prices?product_code=${encodeURIComponent(code)}&currency=INR&size=5`,
      3500
    );
    if (resInr.ok) {
      const data = await resInr.json();
      const item = Array.isArray(data?.items) ? data.items.find((i: { price?: number }) => typeof i.price === 'number' && i.price > 0) : null;
      if (item) {
        return { price: Math.round(item.price * 100) / 100, source: 'Open Prices (INR)' };
      }
    }

    // Fallback to any currency on Open Prices and convert to INR
    const resAny = await fetchWithTimeout(
      `https://prices.openfoodfacts.org/api/v1/prices?product_code=${encodeURIComponent(code)}&size=5`,
      3500
    );
    if (resAny.ok) {
      const data = await resAny.json();
      const item = Array.isArray(data?.items)
        ? data.items.find((i: { price?: number; currency?: string }) => typeof i.price === 'number' && i.price > 0)
        : null;
      if (item) {
        const inr = await convertToInr(item.price, item.currency || 'USD');
        return { price: inr, source: `Open Prices (${item.currency || 'USD'} → INR)` };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function tryOpenFacts(domain: string, sourceLabel: string, code: string): Promise<BarcodeLookupResult | null> {
  try {
    const res = await fetchWithTimeout(`https://${domain}/api/v2/product/${encodeURIComponent(code)}.json`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.status === 1 && data.product) {
      const p = data.product;
      const name = String(p.product_name || p.product_name_en || p.generic_name || '').trim();
      const brand = String(p.brands || '').split(',')[0].trim();
      const rawCat = String(p.categories || '').split(',')[0].trim();
      const category = rawCat ? rawCat.replace(/^[a-z]{2}:/, '') : 'General';
      const qty = p.quantity ? ` (${String(p.quantity).trim()})` : '';

      if (!name && !brand) return null;

      return {
        found: true,
        source: sourceLabel,
        barcode: code,
        brand: brand || 'Generic',
        name: `${name}${qty}`.trim(),
        category,
        description: p.generic_name || p.ingredients_text || '',
        imageUrl: p.image_front_small_url || p.image_url || undefined,
      };
    }
  } catch {
    // ignore timeout/network error and try next provider
  }
  return null;
}

async function tryUpcItemDb(code: string): Promise<BarcodeLookupResult | null> {
  try {
    const res = await fetchWithTimeout(`https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(code)}`);
    if (!res.ok) return null;
    const data = await res.json();
    const item = Array.isArray(data?.items) ? data.items[0] : null;
    if (!item) return null;

    const name = String(item.title || '').trim();
    const brand = String(item.brand || '').trim();
    const category = String(item.category || 'General').split('>').pop()?.trim() || 'General';
    if (!name && !brand) return null;

    let sellingPrice: number | undefined;
    let priceSource: string | undefined;

    if (Array.isArray(item.offers)) {
      const inrOffer = item.offers.find(
        (o: { currency?: string; price?: number }) => o.currency === 'INR' && typeof o.price === 'number' && o.price > 0
      );
      const anyOffer = item.offers.find((o: { price?: number }) => typeof o.price === 'number' && o.price > 0);
      if (inrOffer) {
        sellingPrice = Math.round(inrOffer.price * 100) / 100;
        priceSource = `UPCitemdb (${inrOffer.merchant || 'INR'})`;
      } else if (anyOffer) {
        sellingPrice = await convertToInr(anyOffer.price, anyOffer.currency || 'USD');
        priceSource = `UPCitemdb (${anyOffer.currency || 'USD'} → INR)`;
      }
    }

    if (!sellingPrice && typeof item.lowest_recorded_price === 'number' && item.lowest_recorded_price > 0) {
      sellingPrice = await convertToInr(item.lowest_recorded_price, 'USD');
      priceSource = 'UPCitemdb (USD → INR)';
    }

    return {
      found: true,
      source: 'UPCitemdb',
      barcode: code,
      brand: brand || 'Generic',
      name,
      category,
      description: String(item.description || '').trim(),
      imageUrl: Array.isArray(item.images) ? item.images[0] : undefined,
      sellingPrice,
      priceSource,
    };
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const code = (searchParams.get('code') ?? '').trim();

  if (!code) {
    return NextResponse.json({ error: 'Barcode code is required.' }, { status: 400 });
  }

  // 1. Check owner's existing products across all their shops first
  const localMatch = await prisma.product.findFirst({
    where: {
      barcode: code,
      shop: { ownerId: user.id },
    },
    orderBy: { updatedAt: 'desc' },
  });

  if (localMatch) {
    return NextResponse.json({
      found: true,
      source: 'Your Shop Catalog',
      barcode: code,
      brand: localMatch.brand,
      name: localMatch.name,
      category: localMatch.category,
      description: localMatch.description || '',
      sellingPrice: localMatch.sellingPrice,
      purchasePrice: localMatch.purchasePrice,
      gstPercentage: localMatch.gstPercentage,
      priceSource: 'Saved Shop Price',
    });
  }

  // 2. Query India Open Food Facts + global barcode & price databases
  const [productResult, openPrice] = await Promise.all([
    (async () =>
      (await tryOpenFacts('in.openfoodfacts.org', 'Open Food Facts (India)', code)) ||
      (await tryOpenFacts('world.openfoodfacts.org', 'Open Food Facts', code)) ||
      (await tryUpcItemDb(code)) ||
      (await tryOpenFacts('world.openproductsfacts.org', 'Open Products Facts', code)) ||
      (await tryOpenFacts('world.openbeautyfacts.org', 'Open Beauty Facts', code)))(),
    tryOpenPrices(code),
  ]);

  if (productResult) {
    if (!productResult.sellingPrice && openPrice) {
      productResult.sellingPrice = openPrice.price;
      productResult.priceSource = openPrice.source;
    }
    const queryTerm = [productResult.brand, productResult.name, 'price India'].filter(Boolean).join(' ');
    productResult.googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(queryTerm)}`;
    return NextResponse.json(productResult);
  }

  return NextResponse.json({
    found: false,
    barcode: code,
    ...(openPrice ? { sellingPrice: openPrice.price, priceSource: openPrice.source } : {}),
    googleSearchUrl: `https://www.google.com/search?q=${encodeURIComponent(`${code} price India`)}`,
    message: openPrice
      ? `Live price found (₹${openPrice.price} via ${openPrice.source}), please enter product name/brand manually.`
      : 'No live INR price in free barcode catalogs for this barcode. Enter price manually or check Google Price.',
  });
}
