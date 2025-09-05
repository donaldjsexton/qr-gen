'use client';

type LabelFormat = {
  name: string;
  cols: number;
  rows: number;
  labelWidth: number; // inches
  labelHeight: number; // inches
  marginTop: number;
  marginLeft: number;
  gapX: number;
  gapY: number;
};

const AVERY_FORMATS: LabelFormat[] = [
  { name: 'Avery 5160', cols: 3, rows: 10, labelWidth: 2.625, labelHeight: 1, marginTop: 0.5, marginLeft: 0.19, gapX: 0.125, gapY: 0 },
  { name: 'Avery 5161', cols: 2, rows: 10, labelWidth: 4, labelHeight: 1, marginTop: 0.5, marginLeft: 0.16, gapX: 0.175, gapY: 0 },
  { name: 'Avery 5163', cols: 2, rows: 5, labelWidth: 4, labelHeight: 2, marginTop: 0.5, marginLeft: 0.16, gapX: 0.175, gapY: 0 },
];

export default function PrintSheet({ qrSize = 64, quietZone = 4 }: { qrSize?: number; quietZone?: number }) {
  const format = AVERY_FORMATS[0]; // Default to 5160
  const scale = 72; // 72 points per inch for CSS
  const sheetWidth = 8.5 * scale;
  const sheetHeight = 11 * scale;
  
  return (
    <div style={{ padding: 12, background: '#fff', borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: 14 }}>Print Sheet Preview</h3>
      <select style={{ marginBottom: 12, padding: 4, fontSize: 12 }}>
        {AVERY_FORMATS.map(fmt => (
          <option key={fmt.name} value={fmt.name}>{fmt.name}</option>
        ))}
      </select>
      
      <div style={{ 
        position: 'relative', 
        width: sheetWidth/4, 
        height: sheetHeight/4, 
        border: '1px solid #ddd', 
        background: 'white',
        transform: 'scale(0.25)',
        transformOrigin: 'top left'
      }}>
        {Array.from({ length: format.rows }, (_, row) => 
          Array.from({ length: format.cols }, (_, col) => {
            const x = format.marginLeft * scale + col * (format.labelWidth * scale + format.gapX * scale);
            const y = format.marginTop * scale + row * (format.labelHeight * scale + format.gapY * scale);
            const labelW = format.labelWidth * scale;
            const labelH = format.labelHeight * scale;
            
            return (
              <div key={`${row}-${col}`} style={{
                position: 'absolute',
                left: x,
                top: y,
                width: labelW,
                height: labelH,
                border: '1px dashed #ccc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {/* QR placeholder with quiet zone guides */}
                <div style={{ position: 'relative' }}>
                  <div style={{
                    width: qrSize,
                    height: qrSize,
                    background: 'repeating-linear-gradient(45deg, #000 0px, #000 2px, #fff 2px, #fff 4px)',
                    border: '1px solid #333'
                  }} />
                  {/* Quiet zone guides */}
                  <div style={{
                    position: 'absolute',
                    inset: -quietZone*2,
                    border: '1px dashed #f59e0b',
                    pointerEvents: 'none'
                  }} />
                </div>
              </div>
            );
          })
        )}
      </div>
      
      <div style={{ fontSize: 11, color: '#666', marginTop: 8 }}>
        <div>Format: {format.name} ({format.cols}×{format.rows} labels)</div>
        <div>Label size: {format.labelWidth}" × {format.labelHeight}"</div>
        <div>QR size: {qrSize}px, Quiet zone: {quietZone}px</div>
        <div style={{ color: '#f59e0b' }}>Orange dashed = quiet zone guide</div>
      </div>
    </div>
  );
}

