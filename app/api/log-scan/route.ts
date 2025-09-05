import { NextRequest, NextResponse } from 'next/server';
import { insertScanEvent } from '@/lib/data/db';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as any;
  if (!body || typeof body.slug !== 'string') return NextResponse.json({ ok: false }, { status: 400 });
  await insertScanEvent({
    slug: body.slug,
    ts: body.ts,
    ua_family: body.ua_family ?? null,
    device_type: body.device_type ?? null,
    country: body.country ?? null,
    ip_hash: body.ip_hash ?? null,
    ref: body.ref ?? null
  });
  return NextResponse.json({ ok: true });
}

