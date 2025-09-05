// Server-side SVG->PNG/WebP conversion with Sharp for crisp module alignment
import sharp from 'sharp';

export type ExportFormat = 'svg' | 'png' | 'webp';

export async function exportImage(svg: string, format: ExportFormat, dpi: number = 300): Promise<{ contentType: string; body: Buffer | string; fileExtension: string }> {
  if (format === 'svg') {
    return { contentType: 'image/svg+xml', body: svg, fileExtension: 'svg' };
  }

  try {
    // Extract size from SVG viewBox or width/height
    const sizeMatch = svg.match(/(?:width|viewBox)="(?:\d+\s+\d+\s+)?(\d+)(?:\s+\d+)?"/) || svg.match(/width="(\d+)"/);
    const baseSize = sizeMatch ? parseInt(sizeMatch[1]) : 512;
    
    // Scale for DPI: 300 DPI = 300/96 = 3.125x scale from base 96 DPI
    const scaleFactor = dpi / 96;
    const outputSize = Math.round(baseSize * scaleFactor);
    
    // Sharp SVG->raster conversion with pixel-perfect module alignment
    const buffer = await sharp(Buffer.from(svg))
      .resize(outputSize, outputSize, { 
        kernel: 'nearest', // no interpolation for crisp pixels
        fit: 'fill' 
      })
      .png({ compressionLevel: 9, palette: true }) // optimize for QR patterns
      .toBuffer();
    
    // Convert PNG to WebP if requested
    const finalBuffer = format === 'webp' 
      ? await sharp(buffer).webp({ quality: 95, lossless: true }).toBuffer()
      : buffer;
    
    const contentType = format === 'png' ? 'image/png' : 'image/webp';
    return { contentType, body: finalBuffer, fileExtension: format };
  } catch (error) {
    console.error('Server-side rasterization failed:', error);
    // Fallback to SVG
    return { contentType: 'image/svg+xml', body: svg, fileExtension: 'svg' };
  }
}

