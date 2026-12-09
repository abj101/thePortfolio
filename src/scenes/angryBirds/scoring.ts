import { VICTORY_STARS } from "./constants";

/** 3 stars = all pigs; fewer pigs → fewer stars (min 0). */
export function starsForDefeatedPigs(defeated: number, total: number): number {
  if (total <= 0 || defeated <= 0) return 0;
  if (defeated >= total) return VICTORY_STARS;
  if (defeated >= total - 1) return 2;
  if (defeated >= total - 2) return 1;
  return 0;
}

export function countDefeatedPigs(
  pigs: { alive: boolean }[],
): number {
  return pigs.filter((p) => !p.alive).length;
}
