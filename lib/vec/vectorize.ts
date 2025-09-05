// Placeholder vectorization orchestrator with stubs for WASM-based pipeline.
// Downscale -> grayscale -> threshold (Otsu/manual) -> vectorize -> simplify -> normalize.

export type VectorResult = {
  paths: string[];
  viewBox: [number, number, number, number];
  bbox: { w: number; h: number };
};

export async function vectorizeRasterToSvgPaths(blob: Blob, threshold = 128): Promise<VectorResult> {
  // Simplified vectorization using edge detection + path tracing
  // TODO: Replace with WASM Potrace when bundle size allows
  
  const img = new Image();
  const url = URL.createObjectURL(blob);
  await new Promise<void>((resolve, reject) => { 
    img.onload = () => resolve(); 
    img.onerror = reject;
    img.src = url; 
  });
  
  const canvas = document.createElement('canvas');
  const maxSize = 1024; // downscale constraint
  const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');
  
  // Draw and convert to grayscale + threshold
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const binary: boolean[][] = [];
  
  for (let y = 0; y < canvas.height; y++) {
    binary[y] = [];
    for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4;
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      binary[y][x] = gray < threshold; // dark pixels = true
    }
  }
  
  URL.revokeObjectURL(url);
  
  // Simple contour tracing (Moore boundary following)
  const paths: string[] = [];
  const visited = new Set<string>();
  
  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      const key = `${x},${y}`;
      if (binary[y][x] && !visited.has(key)) {
        const path = traceBoundary(binary, x, y, visited);
        if (path.length > 10) paths.push(path); // filter tiny paths
      }
    }
  }
  
  return { 
    paths: paths.slice(0, 50), // limit complexity
    viewBox: [0, 0, canvas.width, canvas.height], 
    bbox: { w: canvas.width, h: canvas.height } 
  };
}

function traceBoundary(binary: boolean[][], startX: number, startY: number, visited: Set<string>): string {
  const path: [number, number][] = [];
  let x = startX, y = startY;
  let dir = 0; // 0=right, 1=down, 2=left, 3=up
  const dx = [1, 0, -1, 0], dy = [0, 1, 0, -1];
  
  do {
    visited.add(`${x},${y}`);
    path.push([x, y]);
    
    // Find next boundary pixel
    let found = false;
    for (let i = 0; i < 8; i++) {
      const newDir = (dir + i) % 4;
      const nx = x + dx[newDir], ny = y + dy[newDir];
      if (nx >= 0 && ny >= 0 && ny < binary.length && nx < binary[0].length && binary[ny][nx]) {
        x = nx; y = ny; dir = newDir;
        found = true;
        break;
      }
    }
    if (!found) break;
  } while (path.length < 1000 && (x !== startX || y !== startY));
  
  // Convert to SVG path
  if (path.length < 3) return '';
  const [sx, sy] = path[0];
  let d = `M${sx} ${sy}`;
  for (let i = 1; i < path.length; i++) {
    const [px, py] = path[i];
    d += ` L${px} ${py}`;
  }
  return d + ' Z';
}

export function parseSvgToPaths(svg: string): VectorResult {
  const d = Array.from(svg.matchAll(/<path[^>]*\sd=["']([^"']+)["'][^>]*>/gi)).map(m => m[1]);
  // Fallback viewBox 0 0 1 1
  return { paths: d, viewBox: [0, 0, 1, 1], bbox: { w: 1, h: 1 } };
}

