import { hurtboxFromGroupOrigin } from "./fighterCollider";
import type { Vec2 } from "./types";

export type HurtboxRole = "player" | "cpu";

export type AabbEdges = {
  left: number;
  right: number;
  bottom: number;
  top: number;
};

export function aabbEdges(
  cx: number,
  cy: number,
  w: number,
  h: number,
): AabbEdges {
  const hw = w / 2;
  const hh = h / 2;
  return {
    left: cx - hw,
    right: cx + hw,
    bottom: cy - hh,
    top: cy + hh,
  };
}

export function hurtboxEdges(pos: Vec2, role: HurtboxRole = "player"): AabbEdges {
  const h = hurtboxAt(pos, role);
  return aabbEdges(h.x, h.y, h.w, h.h);
}

export function aabbOverlapX(a: AabbEdges, b: AabbEdges): boolean {
  return a.left < b.right && a.right > b.left;
}

export function aabbOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  const aLeft = ax - aw / 2;
  const aRight = ax + aw / 2;
  const aBottom = ay - ah / 2;
  const aTop = ay + ah / 2;
  const bLeft = bx - bw / 2;
  const bRight = bx + bw / 2;
  const bBottom = by - bh / 2;
  const bTop = by + bh / 2;
  return aLeft < bRight && aRight > bLeft && aBottom < bTop && aTop > bBottom;
}

export function hurtboxAt(pos: Vec2, role: HurtboxRole = "player") {
  return hurtboxFromGroupOrigin(pos, role);
}