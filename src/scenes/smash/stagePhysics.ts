import {
  CPU_GROUND_CHECK_W,
  CPU_JUMP_LEDGE_BUFFER,
  FEET_BELOW_ORIGIN,
  GROUND_CHECK_H,
  GROUND_CHECK_W,
  LAND_SURFACE_EPS,
  STAGE_FLOAT_SNAP_FRAC,
  STAGE_HALF,
  STAGE_SURFACE_Y,
} from "./constants";
import type { Hitbox } from "./ledgeHitboxes";
import type { HurtboxRole } from "./aabb";
import type { Vec2 } from "./types";

export function fighterFeetY(pos: Vec2): number {
  return pos[1] - FEET_BELOW_ORIGIN;
}

export function groundCheckHitboxAt(
  pos: Vec2,
  role: HurtboxRole = "player",
): Hitbox {
  const feetY = fighterFeetY(pos);
  return {
    x: pos[0],
    y: feetY + GROUND_CHECK_H / 2,
    w: role === "cpu" ? CPU_GROUND_CHECK_W : GROUND_CHECK_W,
    h: GROUND_CHECK_H,
  };
}

export function isOnStage(x: number): boolean {
  return Math.abs(x) <= STAGE_HALF;
}

export function hasCpuJumpFooting(x: number): boolean {
  return Math.abs(x) <= STAGE_HALF - CPU_JUMP_LEDGE_BUFFER;
}

export function clampFeetToStage(pos: Vec2, vel: Vec2): void {
  if (!isOnStage(pos[0])) return;
  const feet = fighterFeetY(pos);
  const gap = STAGE_SURFACE_Y - feet;
  if (gap > 0) {
    // Below lip (ledge recovery) — don't snap onto deck.
    if (gap > LAND_SURFACE_EPS) return;
    pos[1] += gap;
    if (vel[1] < 0) vel[1] = 0;
  } else if (gap < 0 && -gap <= LAND_SURFACE_EPS) {
    pos[1] += gap * STAGE_FLOAT_SNAP_FRAC;
    if (vel[1] < 0) vel[1] = 0;
  }
}
