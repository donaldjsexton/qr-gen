export const ALLOWLISTED_SCHEMES = new Set([
  'https', 'http', 'mailto', 'tel', 'sms', 'wifi', 'geo', 'bitcoin'
]);

export function validateSlug(slug: string): boolean {
  return /^[a-z0-9-]{3,48}$/.test(slug);
}

export function isAllowedUrl(target: string): boolean {
  try {
    const u = new URL(target);
    return ALLOWLISTED_SCHEMES.has(u.protocol.replace(':', ''));
  } catch {
    return false;
  }
}

export function enforceQuietZone(modules: number, quietModules: number): { ok: boolean; min: number } {
  const min = 4; // modules
  return { ok: quietModules >= min, min };
}

export function moduleSizeOk(mmPerModule: number): { ok: boolean; minMm: number } {
  const minMm = 0.9; // ~0.9mm at 300DPI
  return { ok: mmPerModule >= minMm, minMm };
}

