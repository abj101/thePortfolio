import { aabbOverlap, hurtboxAt, type HurtboxRole } from "./aabb";
import {
  type AttackClipId,
  ATTACK_CLIP_IDS,
  isAttackClipId,
} from "./attackCombo";
import type { ClipId } from "./characterClips";
import {
  CPU_HURT_W,
  HURT_CENTER_Y_OFFSET,
  HURT_H,
  HURT_W,
  SPRITE_W,
} from "./constants";
import { mirrorSpanX, normBoundsForClip, type NormBounds } from "./spriteFrameBounds";
import type { Vec2 } from "./types";

export const ATTACK_ACTIVE_FRAMES: Record<AttackClipId, readonly number[]> = {
  attack1: [2, 3, 4, 5],
  attack2: [3, 4, 5],
  attack3: [3, 4, 5, 6],
};

/** @deprecated Use ATTACK_ACTIVE_FRAMES.attack1 */
export const ATTACK1_ACTIVE_FRAMES = ATTACK_ACTIVE_FRAMES.attack1;

// Strike box uses sprite alpha forward of this U (art faces +X).
const ATTACK_FORWARD_U_MIN = 0.5;

export type AttackHitbox = { x: number; y: number; w: number; h: number };

function isActiveFrame(clipId: AttackClipId, frameIndex: number): boolean {
  return (ATTACK_ACTIVE_FRAMES[clipId] as readonly number[]).includes(frameIndex);
}

export function isFighterMovementLocked(
  clipId: ClipId,
  frameIndex: number,
  attackPressedThisFrame = false,
): boolean {
  if (attackPressedThisFrame) return true;
  if (!isAttackClipId(clipId)) return false;
  return isActiveFrame(clipId, frameIndex);
}

function forwardStrikeExtents(
  pos: Vec2,
  facing: number,
  bounds: NormBounds,
): { xLeft: number; xRight: number } | null {
  const [nl, , nr] = bounds;
  const cx = pos[0];
  const halfW = SPRITE_W / 2;
  const uBack = Math.max(nl, ATTACK_FORWARD_U_MIN);

  const forwardTex = {
    xLeft: cx - halfW + uBack * SPRITE_W,
    xRight: cx - halfW + nr * SPRITE_W,
  };

  const ext =
    facing < 0
      ? mirrorSpanX(cx, forwardTex.xLeft, forwardTex.xRight)
      : forwardTex;

  let xLeft: number;
  let xRight: number;
  if (facing > 0) {
    xLeft = Math.max(cx, ext.xLeft);
    xRight = ext.xRight;
  } else if (facing < 0) {
    xLeft = ext.xLeft;
    xRight = Math.min(cx, ext.xRight);
  } else {
    return null;
  }

  if (xRight - xLeft < 0.05) return null;
  return { xLeft, xRight };
}

function maxForwardReach(clipId: AttackClipId): number {
  const probe: Vec2 = [0, 0];
  let max = 0;
  for (const frame of ATTACK_ACTIVE_FRAMES[clipId]) {
    const bounds = normBoundsForClip(clipId, frame);
    const fwd = forwardStrikeExtents(probe, 1, bounds);
    if (fwd) max = Math.max(max, fwd.xRight - probe[0]);
  }
  return max;
}

const MAX_ATTACK_FORWARD_REACH = Object.fromEntries(
  ATTACK_CLIP_IDS.map((id) => [id, maxForwardReach(id)]),
) as Record<AttackClipId, number>;

export function attackHitFrame(
  clipId: ClipId,
  frameIndex: number,
  attacking: boolean,
): number {
  if (!attacking || !isAttackClipId(clipId)) return -1;
  if (!isActiveFrame(clipId, frameIndex)) return -1;
  return frameIndex;
}

export function attackHitboxAt(
  pos: Vec2,
  facing: number,
  frameIndex: number,
  clipId: ClipId = "attack1",
): AttackHitbox | null {
  if (!isAttackClipId(clipId) || !isActiveFrame(clipId, frameIndex) || facing === 0) {
    return null;
  }

  const bounds = normBoundsForClip(clipId, frameIndex);
  const fwd = forwardStrikeExtents(pos, facing, bounds);
  if (!fwd) return null;

  const strikeY = pos[1] + HURT_CENTER_Y_OFFSET;
  const strikeHalfH = HURT_H * 0.32;

  return {
    x: (fwd.xLeft + fwd.xRight) / 2,
    y: strikeY,
    w: fwd.xRight - fwd.xLeft,
    h: strikeHalfH * 2,
  };
}

export function attackOverlapsHurtbox(
  attackerPos: Vec2,
  defenderPos: Vec2,
  spriteFacing: number,
  frameIndex: number,
  clipId: ClipId = "attack1",
  defenderRole: HurtboxRole,
): boolean {
  const hit = attackHitboxAt(attackerPos, spriteFacing, frameIndex, clipId);
  if (!hit) return false;

  const hurt = hurtboxAt(defenderPos, defenderRole);
  return aabbOverlap(hit.x, hit.y, hit.w, hit.h, hurt.x, hurt.y, hurt.w, hurt.h);
}

export function canAttackConnect(
  attackerPos: Vec2,
  defenderPos: Vec2,
  spriteFacing: number,
  defenderRole: HurtboxRole,
  clipId: AttackClipId = "attack1",
): boolean {
  const dx = defenderPos[0] - attackerPos[0];
  if (Math.sign(dx) !== spriteFacing) return false;

  const hurtW = defenderRole === "cpu" ? CPU_HURT_W : HURT_W;
  const maxRange = MAX_ATTACK_FORWARD_REACH[clipId] + hurtW;
  if (Math.abs(dx) > maxRange) return false;

  for (const f of ATTACK_ACTIVE_FRAMES[clipId]) {
    if (
      attackOverlapsHurtbox(
        attackerPos,
        defenderPos,
        spriteFacing,
        f,
        clipId,
        defenderRole,
      )
    ) {
      return true;
    }
  }

  return false;
}
