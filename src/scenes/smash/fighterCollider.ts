import { CPU_HURT_W, HURT_CENTER_Y_OFFSET, HURT_H, HURT_W } from "./constants";
import type { HurtboxRole } from "./aabb";
import type { Vec2 } from "./types";

export type FighterColliderDims = {
  w: number;
  h: number;
  centerYOffset: number;
};

export function fighterColliderDims(role: HurtboxRole = "player"): FighterColliderDims {
  return {
    w: role === "cpu" ? CPU_HURT_W : HURT_W,
    h: HURT_H,
    centerYOffset: HURT_CENTER_Y_OFFSET,
  };
}

// Matter bodies use CPU width for both — thinner player body tunneled through the deck.
export function matterBodyDims(): FighterColliderDims {
  return {
    w: CPU_HURT_W,
    h: HURT_H,
    centerYOffset: HURT_CENTER_Y_OFFSET,
  };
}

export function groupOriginFromBodyCenter(
  bodyX: number,
  bodyY: number,
  dims: FighterColliderDims,
): Vec2 {
  return [bodyX, bodyY - dims.centerYOffset];
}

export function bodyCenterFromGroupOrigin(pos: Vec2, dims: FighterColliderDims): {
  x: number;
  y: number;
} {
  return { x: pos[0], y: pos[1] + dims.centerYOffset };
}

export function hurtboxFromGroupOrigin(
  pos: Vec2,
  role: HurtboxRole = "player",
): { x: number; y: number; w: number; h: number } {
  const dims = fighterColliderDims(role);
  const c = bodyCenterFromGroupOrigin(pos, dims);
  return { x: c.x, y: c.y, w: dims.w, h: dims.h };
}
