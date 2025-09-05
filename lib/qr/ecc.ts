export type ECC = 'L' | 'M' | 'Q' | 'H';

export function bumpEcc(current: ECC): ECC {
  const order: ECC[] = ['L', 'M', 'Q', 'H'];
  const idx = order.indexOf(current);
  return order[Math.min(order.length - 1, idx + 1)] as ECC;
}

export function autoEcc({ base, hasLogo, lowContrast, highDensity }: { base: ECC; hasLogo: boolean; lowContrast: boolean; highDensity: boolean; }): ECC {
  let level = base;
  if (hasLogo || lowContrast || highDensity) level = bumpEcc(level);
  if ((hasLogo && (lowContrast || highDensity)) || (lowContrast && highDensity)) level = bumpEcc(level);
  return level;
}

