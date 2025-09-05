'use client';

export default function DensityGuard({ modules, sizePx }: { modules: number; sizePx: number }) {
  const pxPerModule = sizePx / modules;
  const dpi = 300;
  const mmPerModule = (pxPerModule / dpi) * 25.4;
  const minMm = 0.9;
  const ok = mmPerModule >= minMm;
  return (
    <div style={{ fontSize: 12, marginTop: 8 }}>
      Module size: {mmPerModule.toFixed(2)} mm {ok ? 'OK' : 'Too small – increase size or reduce data'}
    </div>
  );
}

