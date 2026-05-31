import { aabbOverlap } from "./aabb";
import {
  HURT_CENTER_Y_OFFSET,
  HURT_H,
  HURT_W,
  LEDGE_GRAB_DROP_FROM_BODY_TOP_FRAC,
  LEDGE_GRAB_SIZE,
  LEDGE_HANG_FACE_INSET,
  LEDGE_HANG_WALL_OFFSET,
  STAGE_BOTTOM,
  STAGE_HALF,
  STAGE_LEDGE_GRAB_SIZE,
  STAGE_SURFACE_Y,
  WALL_GRAB_ABOVE_STAGE,
} from "./constants";
import { fighterFeetY } from "./stagePhysics";
import type { HorizontalIntent, Vec2 } from "./types";

export type Hitbox = { x: number; y: number; w: number; h: number };
export type LedgeSide = -1 | 0 | 1;

function bodyTopY(pos: Vec2): number {
  return pos[1] + HURT_CENTER_Y_OFFSET + HURT_H / 2;
}

function ledgeGrabY(pos: Vec2): number {
  const feet = fighterFeetY(pos);
  const top = bodyTopY(pos);
  return top - (top - feet) * LEDGE_GRAB_DROP_FROM_BODY_TOP_FRAC;
}

export function stageLedgeX(side: LedgeSide): number {
  return side * STAGE_HALF;
}

export function stageLedgeHitboxes(): { left: Hitbox; right: Hitbox } {
  const s = STAGE_LEDGE_GRAB_SIZE;
  const y = STAGE_SURFACE_Y - s / 2;
  return {
    left: { x: -STAGE_HALF + s / 2, y, w: s, h: s },
    right: { x: STAGE_HALF - s / 2, y, w: s, h: s },
  };
}

// Grab at body side edges + LEDGE_GRAB_DROP_FROM_BODY_TOP_FRAC (not sprite padding).
export function fighterLedgeGrabPoints(pos: Vec2): {
  left: { x: number; y: number };
  right: { x: number; y: number };
} {
  const yGrab = ledgeGrabY(pos);
  return {
    left: { x: pos[0] - HURT_W / 2, y: yGrab },
    right: { x: pos[0] + HURT_W / 2, y: yGrab },
  };
}

export function fighterLedgeCornerHitboxes(
  pos: Vec2,
): { left: Hitbox; right: Hitbox } {
  const pts = fighterLedgeGrabPoints(pos);
  const s = LEDGE_GRAB_SIZE;
  return {
    left: { x: pts.left.x, y: pts.left.y, w: s, h: s },
    right: { x: pts.right.x, y: pts.right.y, w: s, h: s },
  };
}

export function isPastLedge(pos: Vec2, side: LedgeSide): boolean {
  if (side === 0) return false;
  const grab = fighterLedgeGrabPoints(pos);
  const x = side === -1 ? grab.right.x : grab.left.x;
  return Math.sign(x - stageLedgeX(side)) === side;
}

export function intentTowardLedge(
  heldIntent: HorizontalIntent,
  pos: Vec2,
  side: LedgeSide,
): boolean {
  if (heldIntent === 0 || side === 0) return false;
  const toward = Math.sign(stageLedgeX(side) - pos[0]) as HorizontalIntent;
  return toward !== 0 && heldIntent === toward;
}

export function intentAwayFromLedge(
  heldIntent: HorizontalIntent,
  pos: Vec2,
  side: LedgeSide,
): boolean {
  if (heldIntent === 0 || side === 0) return false;
  const toward = Math.sign(stageLedgeX(side) - pos[0]) as HorizontalIntent;
  const away = (-toward) as HorizontalIntent;
  return away !== 0 && heldIntent === away;
}

export function ledgeOverlapSide(pos: Vec2): LedgeSide {
  const feet = fighterFeetY(pos);
  const top = bodyTopY(pos);
  if (top < STAGE_BOTTOM || feet > STAGE_SURFACE_Y + WALL_GRAB_ABOVE_STAGE) {
    return 0;
  }

  const fighter = fighterLedgeCornerHitboxes(pos);
  const stage = stageLedgeHitboxes();

  if (aabbOverlap(fighter.right.x, fighter.right.y, fighter.right.w, fighter.right.h,
                   stage.left.x, stage.left.y, stage.left.w, stage.left.h)) {
    return -1;
  }
  if (aabbOverlap(fighter.left.x, fighter.left.y, fighter.left.w, fighter.left.h,
                   stage.right.x, stage.right.y, stage.right.w, stage.right.h)) {
    return 1;
  }
  return 0;
}

export function canLedgeGrab(
  pos: Vec2,
  heldIntent: HorizontalIntent,
): LedgeSide {
  const side = ledgeOverlapSide(pos);
  if (side === 0) return 0;
  if (!isPastLedge(pos, side)) return 0;
  if (!intentTowardLedge(heldIntent, pos, side)) return 0;
  return side;
}

function ledgeHangLipY(): number {
  return STAGE_SURFACE_Y - LEDGE_GRAB_SIZE / 2;
}

export function maintainLedgeHang(pos: Vec2, side: LedgeSide): void {
  const lipX = stageLedgeX(side);
  const lipY = ledgeHangLipY();
  const grab = fighterLedgeGrabPoints(pos);
  const pt = side === -1 ? grab.right : grab.left;

  pos[0] += lipX - pt.x;
  const dy = lipY - pt.y;
  if (dy < 0) pos[1] += dy;

  const xLeft = pos[0] - HURT_W / 2;
  const xRight = pos[0] + HURT_W / 2;
  const inset = LEDGE_HANG_FACE_INSET;

  if (side === -1 && xRight > lipX - inset) {
    pos[0] -= xRight - (lipX - inset);
  }
  if (side === 1 && xLeft < lipX + inset) {
    pos[0] += lipX + inset - xLeft;
  }

  // +offset = toward wall (right on left ledge, left on right ledge)
  pos[0] -= side * LEDGE_HANG_WALL_OFFSET;
}

export function snapToLedge(pos: Vec2, side: LedgeSide): void {
  maintainLedgeHang(pos, side);
}
