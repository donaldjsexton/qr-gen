// Simplification helpers for SVG paths

export function roundPath(path: string, decimals = 3): string {
  const re = /(-?\d*\.\d+|-?\d+)/g;
  return path.replace(re, (n) => Number.parseFloat(n).toFixed(decimals));
}

export function filterTinyPaths(paths: string[], bboxArea: number, minPct = 0.005): string[] {
  const threshold = bboxArea * minPct;
  function pathAreaApprox(d: string): number {
    // Very rough: sum of absolute coords deltas
    const nums = (d.match(/-?\d*\.?\d+/g) || []).map(Number);
    let area = 0;
    for (let i = 2; i < nums.length; i += 2) area += Math.abs(nums[i] - nums[i - 2]) + Math.abs(nums[i + 1] - nums[i - 1] || 0);
    return area;
  }
  return paths.filter((d) => pathAreaApprox(d) >= threshold);
}

export function normalizeToUnitSquare(paths: string[], viewBox: [number, number, number, number]) {
  const [minX, minY, w, h] = viewBox;
  if (w === 0 || h === 0) return { paths, viewBox: [0, 0, 1, 1] as [number, number, number, number] };
  
  const sx = 1 / w; const sy = 1 / h;
  const n = paths.map((d) => {
    // More robust coordinate transformation
    return d.replace(/([ML])\s*(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, (match, cmd, x, y) => {
      const nx = (parseFloat(x) - minX) * sx;
      const ny = (parseFloat(y) - minY) * sy;
      return `${cmd}${nx.toFixed(3)} ${ny.toFixed(3)}`;
    });
  });
  return { paths: n, viewBox: [0, 0, 1, 1] as [number, number, number, number] };
}

export function douglasPeucker(points: [number, number][], epsilon = 2): [number, number][] {
  if (points.length <= 2) return points;
  
  // Find point with maximum distance from line between first and last
  let maxDist = 0;
  let maxIndex = 0;
  const [x1, y1] = points[0];
  const [x2, y2] = points[points.length - 1];
  
  for (let i = 1; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const dist = Math.abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) / Math.sqrt((y2 - y1) ** 2 + (x2 - x1) ** 2);
    if (dist > maxDist) {
      maxDist = dist;
      maxIndex = i;
    }
  }
  
  if (maxDist > epsilon) {
    const left = douglasPeucker(points.slice(0, maxIndex + 1), epsilon);
    const right = douglasPeucker(points.slice(maxIndex), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  
  return [points[0], points[points.length - 1]];
}

