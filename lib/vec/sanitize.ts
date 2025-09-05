// Minimal SVG sanitizer: strips dangerous tags/attrs and external refs.
// NOTE: Not a full SVG sanitizer; good enough for controlled vector logos. TODO: swap with audited sanitizer.

const ALLOWED_TAGS = new Set(['svg', 'g', 'path', 'defs', 'clipPath']);
const ALLOWED_ATTRS = new Set(['d', 'fill', 'stroke', 'stroke-width', 'viewBox', 'clip-path', 'transform']);

export function sanitizeSvgString(input: string): string {
  // Remove scripts and foreignObject
  let s = input.replace(/<\s*(script|foreignObject)[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  // Remove event handlers and external hrefs
  s = s.replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
       .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
       .replace(/\s(xlink:)?href\s*=\s*"(http|data:|javascript:)[^"]*"/gi, '')
       .replace(/\s(xlink:)?href\s*=\s*'(http|data:|javascript:)[^']*'/gi, '');
  // Strip disallowed tags
  s = s.replace(/<\/?([a-zA-Z0-9:-]+)([^>]*)>/g, (m, tag, attrs) => {
    const t = String(tag).toLowerCase();
    if (!ALLOWED_TAGS.has(t)) return '';
    const safeAttrs = [] as string[];
    String(attrs).replace(/([a-zA-Z:-]+)=("[^"]*"|'[^']*')/g, (_m2, name, val) => {
      const n = String(name).toLowerCase();
      if (ALLOWED_ATTRS.has(n)) safeAttrs.push(`${n}=${val}`);
      return '';
    });
    return `<${m.startsWith('</') ? '/' : ''}${t}${safeAttrs.length ? ' ' + safeAttrs.join(' ') : ''}>`;
  });
  return s;
}

