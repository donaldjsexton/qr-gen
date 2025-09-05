'use client';

const ICONS: Record<string, string> = {
  link: 'M3 12a5 5 0 0 1 5-5h3v2H8a3 3 0 1 0 0 6h3v2H8a5 5 0 0 1-5-5Zm8-3h2v6h-2V9Zm3-2h-3V5h3a5 5 0 0 1 0 10h-3v-2h3a3 3 0 0 0 0-6Z',
  phone: 'M3 5a2 2 0 0 1 2-2h2l1 3-2 1a12 12 0 0 0 6 6l1-2 3 1v2a2 2 0 0 1-2 2c-7.18 0-13-5.82-13-13Z',
  mail: 'M3 6h18v12H3V6Zm9 5L4 7h16l-8 4Z',
  camera: 'M4 7h4l2-2h4l2 2h4v12H4V7Zm8 3a5 5 0 1 0 .001 10.001A5 5 0 0 0 12 10Z'
};

export default function LogoOverlay({ size, color = '#0E1726', halo = true, name }: { size: number; color?: string; halo?: boolean; name: string; }) {
  if (name === 'none') return null;
  const path = ICONS[name] || ICONS.link;
  const iconSize = Math.round(size * 0.18);
  const center = Math.floor(size / 2);
  const half = Math.floor(iconSize / 2);
  return (
    <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }} viewBox={`0 0 ${size} ${size}`}>
      {halo && <circle cx={center} cy={center} r={half + 10} fill="#fff" opacity="0.95" />}
      <g transform={`translate(${center - half}, ${center - half})`}>
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
          <path d={path} fill={color} />
        </svg>
      </g>
    </svg>
  );
}

