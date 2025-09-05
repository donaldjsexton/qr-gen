import { NextRequest, NextResponse } from 'next/server';
import { isAllowedUrl, validateSlug } from '@/lib/qr/validate';
import { setSlug } from '@/lib/data/kv';
import { upsertShortLink } from '@/lib/data/db';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  const { slug, target, enabled, tags } = body as { slug: string; target: string; enabled: boolean; tags?: string[] };
  if (!validateSlug(slug)) return NextResponse.json({ ok: false, error: 'invalid_slug' }, { status: 400 });
  if (!isAllowedUrl(target)) return NextResponse.json({ ok: false, error: 'invalid_target' }, { status: 400 });

  await setSlug(slug, { target, enabled });
  await upsertShortLink({ slug, target, enabled, tags: tags ?? null });

  return NextResponse.json({ ok: true, slug, target });
}

