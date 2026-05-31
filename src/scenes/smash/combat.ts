import type { RefObject } from "react";
import { attackHitFrame, attackHitboxAt } from "./attackHitboxes";
import { aabbOverlap, hurtboxAt, type HurtboxRole } from "./aabb";
import type { ClipId } from "./characterClips";
import {
  HITSTOP_FRAMES,
  HITSTUN_BASE_S,
  HITSTUN_PER_KB_S,
  HIT_DAMAGE,
} from "./constants";
import { applyKnockback } from "./knockback";
import type { Vec2 } from "./types";

export function tryHit(
  attackerPos: Vec2,
  attackerSpriteFacing: number,
  attackerClipId: ClipId,
  attackerFrameIndex: number,
  attackerAttacking: boolean,
  defenderRole: HurtboxRole,
  attackConnected: RefObject<boolean>,
  defenderPos: Vec2,
  defenderVel: RefObject<Vec2>,
  defenderPercent: RefObject<number>,
  defenderHitFlash: RefObject<number>,
  defenderHitstun: RefObject<number>,
  hitstopTimer: RefObject<number>,
  setDisplayPercent: (n: number) => void,
  defenderGrounded?: RefObject<boolean>,
): boolean {
  if (!attackerAttacking || attackConnected.current) return false;
  const frame = attackHitFrame(attackerClipId, attackerFrameIndex, attackerAttacking);
  if (frame < 0) return false;
  const hit = attackHitboxAt(
    attackerPos,
    attackerSpriteFacing,
    frame,
    attackerClipId,
  );
  if (!hit) return false;
  const hurt = hurtboxAt(defenderPos, defenderRole);
  if (
    !aabbOverlap(hit.x, hit.y, hit.w, hit.h, hurt.x, hurt.y, hurt.w, hurt.h)
  ) {
    return false;
  }

  attackConnected.current = true;
  hitstopTimer.current = HITSTOP_FRAMES;
  const percentBefore = defenderPercent.current;
  defenderPercent.current += HIT_DAMAGE;
  if (defenderGrounded) defenderGrounded.current = false;
  const kb = applyKnockback(
    defenderVel.current,
    attackerSpriteFacing,
    percentBefore,
  );
  defenderHitstun.current = Math.max(
    defenderHitstun.current,
    HITSTUN_BASE_S + kb * HITSTUN_PER_KB_S,
  );
  defenderHitFlash.current = 3;
  setDisplayPercent(Math.round(defenderPercent.current));
  return true;
}
