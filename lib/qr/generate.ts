import type { ECC } from './ecc';
import { enforceQuietZone } from './validate';
import qrcode from 'qrcode-generator';

export type GenerateOptions = {
  payload: string;
  sizePx: number; // total image size
  marginModules: number; // quiet zone in modules
  darkHex: string;
  lightHex: string;
  ecc: ECC;
  rounding: number; // 0..1, adaptive cap inside
  moduleStyle?: 'square' | 'rounded' | 'circle' | 'themed';
  moduleStylePath?: { d: string, viewBox: [number, number, number, number] };
  silhouette?: { d: string, viewBox: [number, number, number, number] };
  logo?: { type: 'lucide' | 'upload', name?: string, svg?: string };
  logoAreaMaxPct?: number;
};

// Minimal, dependency-free placeholder using a tiny QR implementation surrogate.
// TODO: Replace with a compact, audited QR encoder or WASM. For now, draw a dummy pattern so UI and routes function.
export function generateQrSvg(opts: GenerateOptions): { svg: string; modules: number; viewModules: number } {
  const qr = qrcode(0, opts.ecc);
  qr.addData(opts.payload);
  qr.make();
  const modules = qr.getModuleCount();
  const qz = enforceQuietZone(modules, opts.marginModules);
  if (!qz.ok) throw new Error(`Quiet zone must be at least ${qz.min} modules`);
  const viewModules = modules + opts.marginModules * 2;
  const moduleSize = opts.sizePx / viewModules;
  const rounding = Math.max(0, Math.min(1, opts.rounding));

  // Helper: check if position is in a protected pattern (finder, alignment, timing)
  function isProtectedPattern(x: number, y: number): boolean {
    // Finder patterns: 7x7 at corners
    if ((x < 7 && y < 7) || (x >= modules - 7 && y < 7) || (x < 7 && y >= modules - 7)) return true;
    // Timing patterns: row/col 6
    if (x === 6 || y === 6) return true;
    // Alignment patterns (simplified: assume center for most versions)
    const center = Math.floor(modules / 2);
    if (Math.abs(x - center) <= 2 && Math.abs(y - center) <= 2 && modules > 21) return true;
    return false;
  }

  const rects: string[] = [];
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      if (qr.isDark(y, x)) {
        const rx = (x + opts.marginModules) * moduleSize;
        const ry = (y + opts.marginModules) * moduleSize;
        const isProtected = isProtectedPattern(x, y);
        const r = Math.min(moduleSize * 0.35, (moduleSize / 2) * rounding);
        const style = isProtected ? 'square' : (opts.moduleStyle ?? 'square'); // Never morph protected patterns
        
        if (style === 'rounded') {
          rects.push(`<rect x="${rx.toFixed(3)}" y="${ry.toFixed(3)}" width="${moduleSize.toFixed(3)}" height="${moduleSize.toFixed(3)}" rx="${r.toFixed(3)}" ry="${r.toFixed(3)}"/>`);
        } else if (style === 'circle') {
          const d = Math.max(moduleSize * 0.85, moduleSize - 0); // min diameter 0.85×
          const cx = rx + moduleSize / 2;
          const cy = ry + moduleSize / 2;
          rects.push(`<circle cx="${cx.toFixed(3)}" cy="${cy.toFixed(3)}" r="${(d / 2).toFixed(3)}"/>`);
        } else if (style === 'themed' && opts.moduleStylePath) {
          const [vx, vy, vw, vh] = opts.moduleStylePath.viewBox;
          const sx = moduleSize / vw; const sy = moduleSize / vh;
          const tx = rx - vx * sx; const ty = ry - vy * sy;
          rects.push(`<path d="${opts.moduleStylePath.d}" transform="translate(${tx.toFixed(3)},${ty.toFixed(3)}) scale(${sx.toFixed(5)},${sy.toFixed(5)})"/>`);
        } else {
          rects.push(`<rect x="${rx.toFixed(3)}" y="${ry.toFixed(3)}" width="${moduleSize.toFixed(3)}" height="${moduleSize.toFixed(3)}"/>`);
        }
      }
    }
  }

  // Center logo with halo
  let centerLogo = '';
  if (opts.logo) {
    const centerX = opts.sizePx / 2;
    const centerY = opts.sizePx / 2;
    const maxLogoSize = opts.sizePx * Math.sqrt(opts.logoAreaMaxPct || 0.12);
    const logoSize = Math.min(maxLogoSize, opts.sizePx * 0.2); // cap at 20% of side
    const logoHalf = logoSize / 2;
    
    // Halo (white background circle)
    const haloRadius = logoHalf + moduleSize * 0.5;
    const halo = `<circle cx="${centerX}" cy="${centerY}" r="${haloRadius.toFixed(3)}" fill="${opts.lightHex}" opacity="0.95"/>`;
    
    if (opts.logo.type === 'lucide') {
      // Lucide icon (reuse existing LogoOverlay logic)
      const iconPaths: Record<string, string> = {
        link: 'M3 12a5 5 0 0 1 5-5h3v2H8a3 3 0 1 0 0 6h3v2H8a5 5 0 0 1-5-5Zm8-3h2v6h-2V9Zm3-2h-3V5h3a5 5 0 0 1 0 10h-3v-2h3a3 3 0 0 0 0-6Z',
        phone: 'M3 5a2 2 0 0 1 2-2h2l1 3-2 1a12 12 0 0 0 6 6l1-2 3 1v2a2 2 0 0 1-2 2c-7.18 0-13-5.82-13-13Z',
        mail: 'M3 6h18v12H3V6Zm9 5L4 7h16l-8 4Z',
        camera: 'M4 7h4l2-2h4l2 2h4v12H4V7Zm8 3a5 5 0 1 0 .001 10.001A5 5 0 0 0 12 10Z'
      };
      const path = iconPaths[opts.logo.name || 'link'] || iconPaths.link;
      const iconScale = logoSize / 24; // scale from 24x24 viewBox
      centerLogo = halo + `<g transform="translate(${centerX - logoHalf}, ${centerY - logoHalf}) scale(${iconScale})"><path d="${path}" fill="${opts.darkHex}"/></g>`;
    } else if (opts.logo.type === 'upload' && opts.logo.svg) {
      // Uploaded SVG logo
      const scaledSvg = opts.logo.svg.replace(/<svg[^>]*>/, `<svg width="${logoSize}" height="${logoSize}" x="${centerX - logoHalf}" y="${centerY - logoHalf}">`);
      centerLogo = halo + scaledSvg.replace(/<\/?svg[^>]*>/g, '');
    }
  }

  const clip = opts.silhouette ? `<defs><clipPath id="silhouette"><path d="${opts.silhouette.d}"/></clipPath></defs>` : '';
  const clipAttr = opts.silhouette ? ' clip-path="url(#silhouette)"' : '';

  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" width="${opts.sizePx}" height="${opts.sizePx}" viewBox="0 0 ${opts.sizePx} ${opts.sizePx}" shape-rendering="crispEdges">` +
    clip +
    `<g${clipAttr}>` +
    `<rect width="100%" height="100%" fill="${opts.lightHex}"/>` +
    `<g fill="${opts.darkHex}">` + rects.join('') + `</g>` +
    centerLogo +
    `</g>` +
    `</svg>`;

  return { svg, modules, viewModules };
}

