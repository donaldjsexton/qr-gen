import { sql } from '@vercel/postgres';

async function main() {
  await sql`create table if not exists brand_presets (
    id uuid primary key default gen_random_uuid(),
    name text,
    dark_hex text,
    light_hex text,
    module_rounding numeric,
    logo_ref text,
    module_style text,
    module_style_path text,
    silhouette_path text,
    created_at timestamptz default now()
  )`;

  await sql`create table if not exists assets (
    id uuid primary key default gen_random_uuid(),
    kind text,
    name text,
    svg text,
    created_at timestamptz default now()
  )`;

  await sql`create table if not exists export_jobs (
    id uuid primary key default gen_random_uuid(),
    status text,
    rows int,
    result_url text,
    created_at timestamptz default now(),
    finished_at timestamptz
  )`;

  await sql`create table if not exists short_links (
    id uuid primary key default gen_random_uuid(),
    slug text unique,
    target text,
    enabled bool,
    tags text[],
    created_at timestamptz default now(),
    updated_at timestamptz default now()
  )`;

  await sql`create table if not exists scan_events (
    id uuid primary key default gen_random_uuid(),
    slug text,
    ts timestamptz,
    ua_family text,
    device_type text,
    country text,
    ip_hash text,
    ref text
  )`;

  const presets = [
    { name: 'Midnight Air', dark_hex: '#0E1726', light_hex: '#F3F5F9', module_rounding: 0.15, module_style: 'square' },
    { name: 'Indigo Plum', dark_hex: '#4A185B', light_hex: '#FAFAFC', module_rounding: 0.12, module_style: 'rounded' },
    { name: 'Teal Pine', dark_hex: '#0F4D4F', light_hex: '#F1FBFB', module_rounding: 0.12, module_style: 'circle' },
  ];
  for (const p of presets) {
    await sql`insert into brand_presets (id, name, dark_hex, light_hex, module_rounding, logo_ref, module_style, module_style_path, silhouette_path)
      values (gen_random_uuid(), ${p.name}, ${p.dark_hex}, ${p.light_hex}, ${p.module_rounding}, null, ${p.module_style}, null, null)
      on conflict do nothing`;
  }
  console.log('Seeded presets');
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

