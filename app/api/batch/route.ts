import { NextRequest, NextResponse } from 'next/server';
import { generateQrSvg } from '@/lib/qr/generate';
import { exportImage } from '@/lib/qr/export';
import { sanitizeSvgString } from '@/lib/vec/sanitize';
import { contrastPass } from '@/lib/qr/contrast';
import { DEFAULT_PRESETS } from '@/lib/color/palettes';
import { zip } from 'fflate';

type Row = {
  payload: string;
  filename: string;
  ecc?: 'L' | 'M' | 'Q' | 'H';
  size?: number;
  dark?: string;
  light?: string;
  logo?: { type: 'lucide' | 'upload' | 'none'; value?: string };
  module_style?: 'square'|'rounded'|'circle'|'themed';
  module_style_path?: string;
  silhouette_path?: string;
  logo_type?: 'none'|'lucide'|'upload';
  logo_svg?: string;
};

export async function POST(req: NextRequest) {
  const body = await req.json();
  const rows = (body.rows as Row[]) || [];
  const exportFmt = (body.export as 'svg' | 'png' | 'webp' | 'both') || 'svg';

  if (rows.length <= 50) {
    const files: Record<string, Uint8Array> = {};
    for (const r of rows) {
      const dark = r.dark ?? DEFAULT_PRESETS[0].darkHex;
      const light = r.light ?? DEFAULT_PRESETS[0].lightHex;
      const ecc = r.ecc ?? 'M';
      const size = r.size ?? 512;
      const moduleStylePath = r.module_style_path ? { d: sanitizeSvgString(`<path d="${r.module_style_path}"/>`).match(/d=\"([^\"]+)\"/)?.[1] || r.module_style_path, viewBox: [0,0,1,1] as [number,number,number,number] } : undefined;
      const silhouette = r.silhouette_path ? { d: sanitizeSvgString(`<path d="${r.silhouette_path}"/>`).match(/d=\"([^\"]+)\"/)?.[1] || r.silhouette_path, viewBox: [0,0,1,1] as [number,number,number,number] } : undefined;
      const logo = r.logo_type === 'upload' && r.logo_svg ? { type: 'upload' as const, svg: sanitizeSvgString(r.logo_svg) } : (r.logo?.type === 'lucide' ? { type: 'lucide' as const, name: r.logo.value } : undefined);
      const { svg } = generateQrSvg({ payload: r.payload, sizePx: size, marginModules: 4, darkHex: dark, lightHex: light, ecc, rounding: 0.15, moduleStyle: r.module_style, moduleStylePath, silhouette, logo });
      const meta = contrastPass(dark, light);
      const name = (r.filename || 'qr').replace(/[^a-zA-Z0-9-_\.]/g, '_');
      
      // Generate files based on export format
      if (exportFmt === 'svg' || exportFmt === 'both') {
        files[`${name}.svg`] = new TextEncoder().encode(svg);
      }
      if (exportFmt === 'png' || exportFmt === 'both') {
        const pngResult = await exportImage(svg, 'png', 300);
        files[`${name}.png`] = pngResult.body as Uint8Array;
      }
      if (exportFmt === 'webp' || exportFmt === 'both') {
        const webpResult = await exportImage(svg, 'webp', 300);
        files[`${name}.webp`] = webpResult.body as Uint8Array;
      }
      
      // Preflight report
      files[`${name}.txt`] = new TextEncoder().encode(`ecc=${ecc}\ncontrast=${meta.ratio.toFixed(2)}\nquiet_zone_modules=4\nmodule_size_mm=${((size/25.4)*96/300).toFixed(2)}\n`);
    }
    const zipped = await new Promise<Uint8Array>((resolve, reject) => zip(files, (err: any, data: any) => (err ? reject(err) : resolve(data))));
    return new NextResponse(Buffer.from(zipped), { headers: { 'content-type': 'application/zip', 'content-disposition': 'attachment; filename="batch.zip"' } });
  }

  return NextResponse.json({ job_id: 'stub' });
}

