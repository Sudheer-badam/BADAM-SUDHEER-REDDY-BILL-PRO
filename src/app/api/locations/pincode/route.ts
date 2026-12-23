import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const pin = (searchParams.get('pin') ?? '').trim();

  if (!/^\d{6}$/.test(pin)) {
    return NextResponse.json({ error: 'Please enter a valid 6-digit Indian PIN code.' }, { status: 400 });
  }

  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      next: { revalidate: 86400 },
    });
    if (!response.ok) {
      return NextResponse.json({ error: 'PIN code lookup service unavailable.' }, { status: 502 });
    }
    const data = await response.json();
    const first = Array.isArray(data) ? data[0] : null;
    if (!first || first.Status !== 'Success' || !Array.isArray(first.PostOffice) || first.PostOffice.length === 0) {
      return NextResponse.json({ error: 'No location found for this PIN code.' }, { status: 404 });
    }

    const po = first.PostOffice[0];
    return NextResponse.json({
      pinCode: pin,
      state: po.State || '',
      district: po.District || '',
      mandal: po.Block || po.Taluk || po.Division || '',
      village: po.Name || '',
      postOffices: first.PostOffice.map((p: { Name: string; Block?: string; District: string; State: string }) => ({
        name: p.Name,
        block: p.Block || '',
        district: p.District,
        state: p.State,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Could not reach PIN code lookup service. Please enter address manually.' }, { status: 502 });
  }
}
