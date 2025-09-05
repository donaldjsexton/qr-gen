import { sql } from '@vercel/postgres';

export { sql };

export async function insertScanEvent(row: {
  slug: string;
  ts: string;
  ua_family: string | null;
  device_type: string | null;
  country: string | null;
  ip_hash: string | null;
  ref: string | null;
}) {
  try {
    await sql`
      insert into scan_events (id, slug, ts, ua_family, device_type, country, ip_hash, ref)
      values (gen_random_uuid(), ${row.slug}, ${row.ts}, ${row.ua_family}, ${row.device_type}, ${row.country}, ${row.ip_hash}, ${row.ref})
    `;
  } catch (e) {
    // best-effort: swallow errors
    console.error('scan_events insert failed', e);
  }
}

export async function upsertShortLink(row: {
  slug: string; target: string; enabled: boolean; tags: string[] | null;
}) {
  await sql`
    insert into short_links (id, slug, target, enabled, tags, created_at, updated_at)
    values (gen_random_uuid(), ${row.slug}, ${row.target}, ${row.enabled}, ${JSON.stringify(row.tags || [])}, now(), now())
    on conflict (slug) do update set target = excluded.target, enabled = excluded.enabled, tags = ${JSON.stringify(row.tags || [])}, updated_at = now()
  `;
}

export async function listShortLinks() {
  const { rows } = await sql`select slug, target, enabled, tags, created_at, updated_at from short_links order by created_at desc limit 200`;
  return rows;
}

