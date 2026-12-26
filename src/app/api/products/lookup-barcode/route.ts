import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface BarcodeLookupResult {
  found: boolean;
  source?: string;
  barcode: string;
  brand?: string;
  name?: string;
  weight?: string;
  category?: string;
  description?: string;
  imageUrl?: string;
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
      const weight = p.quantity ? String(p.quantity).trim() : '';

      if (!name && !brand) return null;

      return {
        found: true,
        source: sourceLabel,
        barcode: code,
        brand: brand || 'Generic',
        name: name.trim(),
        weight,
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

    return {
      found: true,
      source: 'UPCitemdb',
      barcode: code,
      brand: brand || 'Generic',
      name,
      category,
      description: String(item.description || '').trim(),
      imageUrl: Array.isArray(item.images) ? item.images[0] : undefined,
    };
  } catch {
    return null;
  }
}

async function tryOpenFactsSearch(domain: string, sourceLabel: string, query: string): Promise<BarcodeLookupResult | null> {
  try {
    const res = await fetchWithTimeout(
      `https://${domain}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=5`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const products = Array.isArray(data?.products) ? data.products : [];
    const match = products.find(
      (p: Record<string, unknown>) =>
        (p.product_name || p.product_name_en) && (p.brands || p.categories)
    ) || products[0];
    if (!match) return null;

    const name = String(match.product_name || match.product_name_en || match.generic_name || '').trim();
    const brand = String(match.brands || '').split(',')[0].trim();
    const rawCat = String(match.categories || '').split(',')[0].trim();
    const category = rawCat ? rawCat.replace(/^[a-z]{2}:/, '') : 'General';
    const weight = match.quantity ? String(match.quantity).trim() : '';
    if (!name && !brand) return null;

    return {
      found: true,
      source: sourceLabel,
      barcode: String(match.code || ''),
      brand: brand || '',
      name: name.trim(),
      weight,
      category,
      description: String(match.generic_name || ''),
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
  const q = (searchParams.get('q') ?? '').trim();

  if (!code && q.length >= 3) {
    const queryResult =
      (await tryOpenFactsSearch('in.openfoodfacts.org', 'Open Food Facts (India)', q)) ||
      (await tryOpenFactsSearch('world.openbeautyfacts.org', 'Open Beauty Facts', q)) ||
      (await tryOpenFactsSearch('world.openfoodfacts.org', 'Open Food Facts', q));
    if (queryResult) {
      return NextResponse.json(queryResult);
    }
    return NextResponse.json({ found: false, message: 'No product match for text query.' });
  }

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
      weight: localMatch.weight || '',
      category: localMatch.category,
      description: localMatch.description || '',
    });
  }

  // 2. Query India Open Food Facts + global barcode databases for product details
  const productResult =
    (await tryOpenFacts('in.openfoodfacts.org', 'Open Food Facts (India)', code)) ||
    (await tryOpenFacts('world.openfoodfacts.org', 'Open Food Facts', code)) ||
    (await tryUpcItemDb(code)) ||
    (await tryOpenFacts('world.openproductsfacts.org', 'Open Products Facts', code)) ||
    (await tryOpenFacts('world.openbeautyfacts.org', 'Open Beauty Facts', code));

  if (productResult) {
    return NextResponse.json(productResult);
  }

  return NextResponse.json({
    found: false,
    barcode: code,
    message: 'Product not found in online barcode databases. Please enter details manually.',
  });
}
