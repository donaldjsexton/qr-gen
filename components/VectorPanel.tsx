'use client';

import { useMemo, useState } from 'react';
import { sanitizeSvgString } from '@/lib/vec/sanitize';
import { parseSvgToPaths, vectorizeRasterToSvgPaths } from '@/lib/vec/vectorize';

export type VectorState = {
  logoType: 'none' | 'lucide' | 'upload';
  logoSvg?: string;
  logoSizePct: number; // of QR side
  silhouetteSvg?: string;
  moduleStyle: 'square' | 'rounded' | 'circle' | 'themed';
  moduleStylePath?: string;
};

export default function VectorPanel({ value, onChange }: { value: VectorState; onChange: (v: VectorState) => void }) {
  const [threshold, setThreshold] = useState(128);
  const [busy, setBusy] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewCanvas, setPreviewCanvas] = useState<string | null>(null);

  // Live threshold preview
  async function updatePreview(file: File, thresh: number) {
    if (!file || file.type === 'image/svg+xml') return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    await new Promise<void>((resolve) => { img.onload = () => resolve(); img.src = url; });
    
    const canvas = document.createElement('canvas');
    const maxSize = 200;
    const scale = Math.min(maxSize / img.width, maxSize / img.height);
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    
    // Apply threshold to preview
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      const binary = gray > thresh ? 255 : 0;
      data[i] = data[i + 1] = data[i + 2] = binary;
    }
    ctx.putImageData(imageData, 0, 0);
    setPreviewCanvas(canvas.toDataURL());
    URL.revokeObjectURL(url);
  }

  async function onLogoUpload(file: File) {
    setPreviewFile(file);
    if (file.type === 'image/svg+xml') {
      const text = await file.text();
      const safe = sanitizeSvgString(text);
      onChange({ ...value, logoType: 'upload', logoSvg: safe });
      return;
    }
    await updatePreview(file, threshold);
  }

  async function vectorizeCurrentFile() {
    if (!previewFile || previewFile.type === 'image/svg+xml') return;
    setBusy(true);
    try {
      const res = await vectorizeRasterToSvgPaths(previewFile, threshold);
      const svg = `<svg viewBox="${res.viewBox.join(' ')}" xmlns="http://www.w3.org/2000/svg">${res.paths.map(d => `<path d="${d}"/>`).join('')}</svg>`;
      onChange({ ...value, logoType: 'upload', logoSvg: sanitizeSvgString(svg) });
    } finally {
      setBusy(false);
    }
  }

  async function onSilhouetteUpload(file: File) {
    if (file.type === 'image/svg+xml') {
      const text = await file.text();
      const safe = sanitizeSvgString(text);
      onChange({ ...value, silhouetteSvg: safe });
      return;
    }
    setBusy(true);
    try {
      const res = await vectorizeRasterToSvgPaths(file, threshold);
      const svg = `<svg viewBox="${res.viewBox.join(' ')}" xmlns="http://www.w3.org/2000/svg">${res.paths.map(d => `<path d="${d}"/>`).join('')}</svg>`;
      onChange({ ...value, silhouetteSvg: sanitizeSvgString(svg) });
    } finally {
      setBusy(false);
    }
  }

  const pathCount = useMemo(() => (value.logoSvg ? parseSvgToPaths(value.logoSvg).paths.length : 0), [value.logoSvg]);

  return (
    <section style={{ background: '#fff', padding: 12, borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Logo upload (PNG/JPG/SVG)</label>
          <input type="file" accept="image/*,image/svg+xml" onChange={(e) => e.target.files && onLogoUpload(e.target.files[0])} />
          {previewCanvas && (
            <div style={{ marginTop: 8 }}>
              <img src={previewCanvas} style={{ maxWidth: 120, border: '1px solid #ddd', borderRadius: 4 }} alt="Threshold preview" />
              <button onClick={vectorizeCurrentFile} disabled={busy} style={{ marginLeft: 8, padding: '4px 8px', fontSize: 12 }}>
                {busy ? 'Vectorizing...' : 'Vectorize'}
              </button>
            </div>
          )}
          {value.logoSvg && <div style={{ fontSize: 12, color: '#555' }}>Vector paths: {pathCount}</div>}
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Logo size (% of side, max 12%)</label>
          <input type="range" min={0} max={12} value={value.logoSizePct} onChange={(e) => onChange({ ...value, logoSizePct: Number(e.target.value) })} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Silhouette frame (SVG or raster→vector)</label>
          <input type="file" accept="image/*,image/svg+xml" onChange={(e) => e.target.files && onSilhouetteUpload(e.target.files[0])} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Module style</label>
          <select value={value.moduleStyle} onChange={(e) => onChange({ ...value, moduleStyle: e.target.value as any })}>
            <option value="square">Square</option>
            <option value="rounded">Rounded</option>
            <option value="circle">Circle</option>
            <option value="themed">Themed</option>
          </select>
        </div>
        {value.moduleStyle === 'themed' && (
          <div>
            <label style={{ display: 'block', fontSize: 12 }}>Themed path (single path d)</label>
            <textarea value={value.moduleStylePath || ''} onChange={(e) => onChange({ ...value, moduleStylePath: e.target.value })} style={{ width: '100%', height: 80 }} />
          </div>
        )}
        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Threshold: {threshold} (vectorize)</label>
          <input type="range" min={0} max={255} value={threshold} onChange={(e) => {
            const t = Number(e.target.value);
            setThreshold(t);
            if (previewFile) updatePreview(previewFile, t);
          }} />
        </div>
        {busy && <div style={{ fontSize: 12 }}>Processing…</div>}
      </div>
    </section>
  );
}

