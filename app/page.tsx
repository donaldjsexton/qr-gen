'use client';

import { useMemo, useState, lazy, Suspense } from 'react';
import { getInitialPreset } from '@/lib/color/palettes';
import { contrastPass } from '@/lib/qr/contrast';
import { generateQrSvg } from '@/lib/qr/generate';
import { autoEcc } from '@/lib/qr/ecc';
import Controls from '@/components/Controls';
import PresetsMenu from '@/components/PresetsMenu';
import PreviewSVG from '@/components/PreviewSVG';
import LogoOverlay from '@/components/LogoOverlay';
import DensityGuard from '@/components/DensityGuard';
import PrintSheet from '@/components/PrintSheet';

const VectorPanel = lazy(() => import('@/components/VectorPanel'));

export type VectorState = {
  logoType: 'none' | 'lucide' | 'upload';
  logoSvg?: string;
  logoSizePct: number;
  silhouetteSvg?: string;
  moduleStyle: 'square' | 'rounded' | 'circle' | 'themed';
  moduleStylePath?: string;
};

export default function Page() {
  const preset = getInitialPreset();
  const [payload, setPayload] = useState('https://example.com');
  const [dark, setDark] = useState(preset.darkHex);
  const [light, setLight] = useState(preset.lightHex);
  const [size, setSize] = useState(320);
  const [margin, setMargin] = useState(4);
  const [ecc, setEcc] = useState<'L'|'M'|'Q'|'H'>('M');
  const [rounding, setRounding] = useState(0.15);
  const [logo, setLogo] = useState('none');
  const [vectorState, setVectorState] = useState<VectorState>({
    logoType: 'none',
    logoSizePct: 12,
    moduleStyle: 'square'
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Calculate effective logo area and density-based backoff
  const hasLogo = vectorState.logoType !== 'none' || logo !== 'none';
  const logoSizeFraction = Math.min(vectorState.logoSizePct / 100, 0.12); // hard cap 12%
  const overlayArea = hasLogo ? (size * logoSizeFraction) ** 2 : 0;
  const qrArea = size * size;
  const overlayPct = overlayArea / qrArea;
  
  // Adaptive backoff: reduce rounding as density increases
  const estimatedModules = Math.sqrt(payload.length * 8) + 25; // rough estimate
  const densityFactor = Math.min(1, 25 / estimatedModules);
  const adaptiveRounding = rounding * densityFactor;

  const c = contrastPass(dark, light);
  const effectiveEcc = autoEcc({ base: ecc, hasLogo, lowContrast: !c.pass, highDensity: estimatedModules > 40 });
  
  // Auto-expand margin if silhouette would intrude on quiet zone
  let effectiveMargin = margin;
  if (vectorState.silhouetteSvg) {
    // Simple heuristic: if silhouette exists, ensure at least 6 modules margin
    effectiveMargin = Math.max(margin, 6);
  }
  
  const generateOptions = useMemo(() => ({
    payload, 
    sizePx: size, 
    marginModules: effectiveMargin, 
    darkHex: dark, 
    lightHex: light, 
    ecc: effectiveEcc, 
    rounding: adaptiveRounding,
    moduleStyle: vectorState.moduleStyle,
    moduleStylePath: vectorState.moduleStylePath ? { d: vectorState.moduleStylePath, viewBox: [0,0,1,1] as [number,number,number,number] } : undefined,
    silhouette: vectorState.silhouetteSvg ? { d: vectorState.silhouetteSvg, viewBox: [0,0,1,1] as [number,number,number,number] } : undefined,
    logo: vectorState.logoType === 'upload' && vectorState.logoSvg ? { type: 'upload' as const, svg: vectorState.logoSvg } : (logo !== 'none' ? { type: 'lucide' as const, name: logo } : undefined),
    logoAreaMaxPct: 0.12
  }), [payload, size, effectiveMargin, dark, light, effectiveEcc, adaptiveRounding, vectorState, logo]);
  
  const result = useMemo(() => generateQrSvg(generateOptions), [generateOptions]);
  
  // Validate module separation for morphed styles (after result is available)
  const moduleSize = size / (result?.viewModules || 25);
  const minSeparation = moduleSize * 0.15;
  let separationOk = true;
  let separationMessage = '';
  
  if (vectorState.moduleStyle === 'circle') {
    const circleDiameter = Math.max(moduleSize * 0.85, moduleSize);
    const actualSeparation = moduleSize - circleDiameter;
    separationOk = actualSeparation >= minSeparation;
    separationMessage = separationOk ? '' : `Circle too large - reduce to maintain ${minSeparation.toFixed(1)}px separation`;
  } else if (vectorState.moduleStyle === 'rounded') {
    const maxRounding = moduleSize * 0.35;
    const actualRounding = Math.min(maxRounding, (moduleSize / 2) * adaptiveRounding);
    separationOk = (moduleSize - actualRounding * 2) >= minSeparation;
    separationMessage = separationOk ? '' : `Rounding too aggressive for density`;
  }
  
  const canExport = c.pass && separationOk;
  const svg = result.svg;

  function downloadSvg() {
    if (!canExport) {
      alert(`Cannot export: ${!c.pass ? 'Contrast too low. ' : ''}${!separationOk ? separationMessage : ''}`);
      return;
    }
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'qr.svg';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function downloadRaster(type: 'png' | 'webp') {
    if (!canExport) {
      alert(`Cannot export: ${!c.pass ? 'Contrast too low. ' : ''}${!separationOk ? separationMessage : ''}`);
      return;
    }
    const img = new Image();
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    await new Promise<void>((resolve) => { img.onload = () => resolve(); img.src = url; });
    const canvas = document.createElement('canvas');
    // Pixel snapping: ensure modules align to pixel grid at 300 DPI
    const dpi = 300;
    const scaleFactor = dpi / 96; // 96 DPI default
    canvas.width = size * scaleFactor; 
    canvas.height = size * scaleFactor;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false; // crisp pixels
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const dataUrl = canvas.toDataURL(type === 'png' ? 'image/png' : 'image/webp');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `qr.${type}`;
    a.click();
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-slate-800 mb-2">QR Generator Pro</h1>
        <p className="text-slate-600 text-lg">Create professional, customizable QR codes with advanced features</p>
      </header>

      {/* Quick Actions */}
      <div className="mb-8">
        <PresetsMenu onPick={(d, l) => { setDark(d); setLight(l); }} onPayloadGenerate={setPayload} />
      </div>

      {/* Advanced Toggle */}
      <div className="mb-6 text-center">
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)} 
          className={`btn ${showAdvanced ? 'btn-primary' : 'btn-outline'} transition-all duration-300`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
          </svg>
          {showAdvanced ? 'Hide Advanced Features' : 'Show Advanced Features'}
        </button>
      </div>

      {/* Main Content Grid */}
      <div className={`grid gap-8 transition-all duration-500 ${showAdvanced ? 'grid-cols-1 lg:grid-cols-3' : 'grid-cols-1 lg:grid-cols-2'}`}>
        
        {/* Controls Panel */}
        <div className="card fade-in">
          <div className="card-header">
            <h2 className="card-title">Configuration</h2>
          </div>
          <div className="card-body">
            <Controls 
              payload={payload} onPayload={setPayload}
              dark={dark} onDark={setDark}
              light={light} onLight={setLight}
              size={size} onSize={setSize}
              margin={margin} onMargin={setMargin}
              ecc={ecc} onEcc={setEcc}
              rounding={rounding} onRounding={setRounding}
              logo={logo} onLogo={setLogo} 
            />
          </div>
        </div>

        {/* Vector Panel (Advanced) */}
        {showAdvanced && (
          <div className="card slide-up">
            <div className="card-header">
              <h2 className="card-title">Vector Customization</h2>
            </div>
            <div className="card-body">
              <Suspense fallback={
                <div className="loading p-8 text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-sm text-slate-600">Loading vector tools...</p>
                </div>
              }>
                <VectorPanel value={vectorState} onChange={setVectorState} />
              </Suspense>
            </div>
          </div>
        )}

        {/* Preview Panel */}
        <div className={`card ${showAdvanced ? 'lg:col-span-1' : 'lg:col-span-1'} fade-in`}>
          <div className="card-header">
            <h2 className="card-title">Preview & Export</h2>
          </div>
          <div className="card-body text-center">
            
            {/* QR Preview */}
            <div className="mb-6 p-4 bg-slate-50 rounded-lg inline-block">
              <PreviewSVG svg={svg} size={Math.min(size, 320)} overlay={<LogoOverlay size={Math.min(size, 320)} name={logo} />} />
            </div>

            {/* Export Buttons */}
            <div className="flex justify-center gap-3 mb-6">
              <button 
                onClick={downloadSvg} 
                disabled={!canExport} 
                className={`btn ${canExport ? 'btn-primary' : 'btn-outline'}`}
                title="Download as SVG vector format"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
                SVG
              </button>
              <button 
                onClick={() => downloadRaster('png')} 
                disabled={!canExport} 
                className={`btn ${canExport ? 'btn-secondary' : 'btn-outline'}`}
                title="Download as PNG (300 DPI)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                PNG
              </button>
              <button 
                onClick={() => downloadRaster('webp')} 
                disabled={!canExport} 
                className={`btn ${canExport ? 'btn-outline' : 'btn-outline'}`}
                title="Download as WebP (optimized)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                WebP
              </button>
            </div>

            {/* Export Warning */}
            {!canExport && (
              <div className="badge badge-error mb-4">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                Export blocked: {!c.pass && 'Low contrast. '}{!separationOk && separationMessage}
              </div>
            )}

            {/* Status Badges */}
            <div className="flex flex-wrap justify-center gap-2 text-xs">
              <span className={`badge ${c.pass ? 'badge-success' : 'badge-error'}`}>
                Contrast: {c.ratio.toFixed(2)}x {c.pass ? 'PASS' : 'FAIL'}
              </span>
              <span className={`badge ${effectiveEcc !== ecc ? 'badge-warning' : 'badge-success'}`}>
                ECC: {effectiveEcc}{effectiveEcc !== ecc ? ' (auto-bumped)' : ''}
              </span>
              <span className={`badge ${effectiveMargin > margin ? 'badge-warning' : 'badge-success'}`}>
                Quiet zone: {effectiveMargin} modules{effectiveMargin > margin ? ' (auto-expanded)' : ''}
              </span>
              <span className={`badge ${overlayPct > 0.12 ? 'badge-error' : 'badge-success'}`}>
                Overlay: {(overlayPct * 100).toFixed(1)}%
              </span>
              <span className={`badge ${densityFactor < 1 ? 'badge-warning' : 'badge-success'}`}>
                Density: {(densityFactor * 100).toFixed(0)}%
              </span>
            </div>

            <div className="mt-4">
              <DensityGuard modules={result.viewModules} sizePx={size} />
              {estimatedModules > 40 && (
                <div className="badge badge-warning mt-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  High density: auto-reduced morphing
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Print Preview */}
      <div className="mt-12">
        <div className="card slide-up">
          <div className="card-header">
            <h2 className="card-title">Print Preview</h2>
            <p className="text-sm text-slate-600">Preview how your QR codes will look on standard label sheets</p>
          </div>
          <div className="card-body">
            <PrintSheet qrSize={Math.min(size/4, 96)} quietZone={effectiveMargin} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-16 text-center text-sm text-slate-500">
        <p>Built with Next.js 15 • Deployed on Vercel • <a href="/dashboard" className="text-blue-600 hover:underline">View Dashboard</a></p>
      </footer>
    </div>
  );
}

