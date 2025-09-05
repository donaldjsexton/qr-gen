function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  const bigint = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return { r, g, b };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b].map(v => v / 255).map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  const [R, G, B] = srgb;
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contrastRatio(hex1: string, hex2: string): number {
  const L1 = relativeLuminance(hex1);
  const L2 = relativeLuminance(hex2);
  const [light, dark] = L1 > L2 ? [L1, L2] : [L2, L1];
  return (light + 0.05) / (dark + 0.05);
}

export function contrastPass(darkHex: string, lightHex: string): { pass: boolean; ratio: number; min: number } {
  const ratio = contrastRatio(darkHex, lightHex);
  const min = 3.0; // relaxed WCAG-ish for large modules
  return { pass: ratio >= min, ratio, min };
}

export function suggestContrastNudge(darkHex: string, lightHex: string): { darkHex: string; lightHex: string } {
  // Simple nudge: darken dark and lighten light slightly
  function clampHex(num: number) { return Math.max(0, Math.min(255, Math.round(num))); }
  function adjust(hex: string, amount: number) {
    const { r, g, b } = hexToRgb(hex);
    const nr = clampHex(r + amount);
    const ng = clampHex(g + amount);
    const nb = clampHex(b + amount);
    return `#${[nr, ng, nb].map(v => v.toString(16).padStart(2, '0')).join('')}`;
  }
  return {
    darkHex: adjust(darkHex, -20),
    lightHex: adjust(lightHex, +20)
  };
}

