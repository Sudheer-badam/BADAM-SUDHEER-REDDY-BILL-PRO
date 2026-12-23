import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') ?? '').trim();

  if (q.length < 3) {
    return NextResponse.json({ error: 'Enter at least 3 characters to search.' }, { status: 400 });
  }

  try {
    const response = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(q)}`, {
      next: { revalidate: 86400 },
    });
    if (!response.ok) {
      return NextResponse.json({ error: 'India Post search service unavailable.' }, { status: 502 });
    }
    const data = await response.json();
    const first = Array.isArray(data) ? data[0] : null;
    if (!first || first.Status !== 'Success' || !Array.isArray(first.PostOffice)) {
      return NextResponse.json({ results: [] });
    }

    const results = first.PostOffice.slice(0, 20).map(
      (p: { Name: string; Block?: string; District: string; State: string; Pincode: string }) => ({
        village: p.Name || '',
        mandal: p.Block || '',
        district: p.District || '',
        state: p.State || '',
        pinCode: p.Pincode || '',
      })
    );

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: 'Could not reach India Post service.' }, { status: 502 });
  }
}
