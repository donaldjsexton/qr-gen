'use client';

export default function PreviewSVG({ svg, size, overlay }: { svg: string; size: number; overlay?: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div dangerouslySetInnerHTML={{ __html: svg }} />
      {overlay}
    </div>
  );
}

