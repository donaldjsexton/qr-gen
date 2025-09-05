import { listShortLinks, sql } from '@/lib/data/db';
import { getHits } from '@/lib/data/kv';

// Force dynamic rendering to prevent build-time database calls
export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const rows = await listShortLinks();
  const lastScan = await sql`select slug, max(ts) as last_ts from scan_events group by slug`;
  const slugToLast = new Map<string, string>();
  for (const r of lastScan.rows as any[]) slugToLast.set(r.slug, r.last_ts);
  const withHits = await Promise.all(rows.map(async (r: any) => ({ ...r, hits: await getHits(r.slug), last_ts: slugToLast.get(r.slug) })));
  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: 16 }}>
      <h1 style={{ fontSize: 20, marginBottom: 8 }}>Dashboard</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Slug</th>
            <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Target</th>
            <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Enabled</th>
            <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Tags</th>
            <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Hits</th>
            <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Last scan</th>
            <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Updated</th>
          </tr>
        </thead>
        <tbody>
          {withHits.map((r) => (
            <tr key={r.slug}>
              <td style={{ padding: 8 }}>{r.slug}</td>
              <td style={{ padding: 8, maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.target}</td>
              <td style={{ padding: 8 }}>{r.enabled ? 'Yes' : 'No'}</td>
              <td style={{ padding: 8 }}>{Array.isArray(r.tags) ? r.tags.join(', ') : ''}</td>
              <td style={{ padding: 8 }}>{r.hits ?? 0}</td>
              <td style={{ padding: 8 }}>{r.last_ts ? new Date(r.last_ts).toLocaleString() : '-'}</td>
              <td style={{ padding: 8 }}>{new Date(r.updated_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}

