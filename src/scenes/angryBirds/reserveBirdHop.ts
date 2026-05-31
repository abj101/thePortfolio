export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function hopArcPosition(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  t: number,
  arcHeight: number,
): { x: number; y: number } {
  const e = easeOutCubic(t);
  const x = fromX + (toX - fromX) * e;
  const y = fromY + (toY - fromY) * e + arcHeight * 4 * e * (1 - e);
  return { x, y };
}
