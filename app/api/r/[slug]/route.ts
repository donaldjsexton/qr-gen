import { NextRequest, NextResponse } from 'next/server';
import { getSlug, incrDaily, incrHit } from '@/lib/data/kv';
import { insertScanEvent } from '@/lib/data/db';

export const runtime = 'edge';

function yyyymmdd(d = new Date()) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function hashIp(ip: string | null, salt: string): string | null {
  if (!ip) return null;
  // Simple non-crypto hash for MVP; replace with subtle crypto when available in edge runtime.
  let h = 0;
  const s = ip + '|' + salt;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return String(h >>> 0);
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const record = await getSlug(slug);
  if (!record || !record.enabled) {
    return new NextResponse('Not found', { status: 404 });
  }

  // Increment KV counters fire-and-forget
  const day = yyyymmdd();
  incrHit(slug);
  incrDaily(slug, day);

  // Best-effort Postgres log
  try {
    const ua = req.headers.get('user-agent') || '';
    const uaFamily = /iPhone|iPad|iPod|Android/i.test(ua) ? 'Mobile' : /Chrome|Safari|Firefox|Edge/i.test(ua) ? 'Browser' : 'Other';
    const deviceType = /Mobile|Android|iPhone|iPad/i.test(ua) ? 'mobile' : 'desktop';
    const country = req.headers.get('x-vercel-ip-country') || null;
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
    const ref = req.headers.get('referer') || null;
    const salt = new Date().toISOString().slice(0, 10); // rotate daily
    const ip_hash = hashIp(ip, salt);
    insertScanEvent({ slug, ts: new Date().toISOString(), ua_family: uaFamily, device_type: deviceType, country, ip_hash, ref });
  } catch {}

  return NextResponse.redirect(record.target, 302);
}

