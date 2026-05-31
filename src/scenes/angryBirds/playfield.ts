import { MAX_DRAG } from "./constants";

export function clampDrag(dx: number, dy: number): [number, number] {
  const dist = Math.hypot(dx, dy);
  if (dist <= MAX_DRAG || dist === 0) return [dx, dy];
  const s = MAX_DRAG / dist;
  return [dx * s, dy * s];
}
