import { kv } from '@vercel/kv';

export type SlugRecord = { target: string; enabled: boolean };

export async function getSlug(slug: string): Promise<SlugRecord | null> {
  const data = await kv.get<SlugRecord>(`slugs:${slug}`);
  return data ?? null;
}

export async function setSlug(slug: string, rec: SlugRecord): Promise<void> {
  await kv.set(`slugs:${slug}`, rec);
}

export async function incrHit(slug: string): Promise<void> {
  await kv.incr(`hits:${slug}`);
}

export async function incrDaily(slug: string, yyyymmdd: string): Promise<void> {
  await kv.incr(`daily:${slug}:${yyyymmdd}`);
}

export async function getHits(slug: string): Promise<number> {
  const n = await kv.get<number>(`hits:${slug}`);
  return typeof n === 'number' ? n : 0;
}

