import type { Group } from "three";
import type { RefObject } from "react";
import { isAttackClipId } from "./attackCombo";
import { ATTACK_ACTIVE_FRAMES } from "./attackHitboxes";
import type { ClipId } from "./characterClips";
import {
  AIR_ACCEL,
  ATTACK_COOLDOWN,
  ATTACK_DURATION,
  ATTACK2_FORWARD_SPEED,
  ATTACK3_FORWARD_SPEED,
  ATTACK_FORWARD_SPEED,
  FIGHTER_RENDER_Z,
  GRAVITY,
  JUMP_FORCE,
  WORLD_SCALE,
} from "./constants";
import type { Vec2 } from "./types";
export function syncMesh(
  group: Group | null,
  pos: Vec2,
  spriteFacing: number,
  hitFlash: number,
  combatFacing: number,
) {
  if (!group) return;
  const flashX = hitFlash > 0 ? combatFacing * 0.2 * WORLD_SCALE : 0;
  group.position.set(pos[0] + flashX, pos[1], FIGHTER_RENDER_Z);
  group.scale.set(spriteFacing * WORLD_SCALE, WORLD_SCALE, WORLD_SCALE);
}

export type ApplyForcesOptions = {
  skipGravity?: boolean;
  skipHorizontal?: boolean;
  movementLocked?: boolean;
  inHitstun?: boolean;
  attackClipId?: ClipId | null;
  attackFrameIndex?: number;
};

function attackForwardSpeed(clipId: ClipId, frameIndex: number): number {
  if (!isAttackClipId(clipId)) return 0;
  if (!(ATTACK_ACTIVE_FRAMES[clipId] as readonly number[]).includes(frameIndex)) {
    return 0;
  }
  if (clipId === "attack1") return ATTACK_FORWARD_SPEED;
  if (clipId === "attack2") return ATTACK2_FORWARD_SPEED;
  return ATTACK3_FORWARD_SPEED;
}

export function applyFighterForces(
  pos: Vec2,
  vel: Vec2,
  grounded: boolean,
  delta: number,
  horizontalVel: number | null,
  jump: boolean,
  attack: boolean,
  attacking: RefObject<boolean>,
  attackTimer: RefObject<number>,
  cooldown: RefObject<number>,
  facing: RefObject<number>,
  airJumpsLeft?: RefObject<number>,
  attackConnected?: RefObject<boolean>,
  options: ApplyForcesOptions = {},
): { jumped: boolean } {
  const {
    skipGravity = false,
    skipHorizontal = false,
    movementLocked = false,
    inHitstun = false,
    attackClipId = null,
    attackFrameIndex = 0,
  } = options;
  let jumped = false;

  const moveBlocked = movementLocked;

  if (!skipGravity && !grounded) {
    vel[1] += GRAVITY * delta;
  } else if (grounded && vel[1] < 0) {
    vel[1] = 0;
  }

  if (jump) {
    if (grounded) {
      vel[1] = JUMP_FORCE;
      grounded = false;
      jumped = true;
    } else if (airJumpsLeft && airJumpsLeft.current > 0) {
      vel[1] = JUMP_FORCE;
      airJumpsLeft.current -= 1;
      jumped = true;
    }
  }

  if (attack && cooldown.current <= 0 && !attacking.current) {
    attacking.current = true;
    attackTimer.current = ATTACK_DURATION;
    cooldown.current = ATTACK_COOLDOWN;
    if (attackConnected) attackConnected.current = false;
  }

  if (moveBlocked) {
    const fwd =
      attackClipId && isAttackClipId(attackClipId)
        ? attackForwardSpeed(attackClipId, attackFrameIndex)
        : 0;
    if (fwd > 0 && facing.current !== 0) {
      pos[0] += facing.current * fwd * delta;
      vel[0] = 0;
    } else {
      vel[0] = 0;
    }
  } else if (!skipHorizontal) {
    if (grounded && !inHitstun) {
      vel[0] = horizontalVel ?? 0;
    } else if (!grounded && horizontalVel !== null) {
      const diff = horizontalVel - vel[0];
      const maxStep = AIR_ACCEL * delta;
      if (Math.abs(diff) <= maxStep) vel[0] = horizontalVel;
      else vel[0] += Math.sign(diff) * maxStep;
    }
    if (horizontalVel !== null) {
      if (horizontalVel < 0) facing.current = -1;
      if (horizontalVel > 0) facing.current = 1;
    }
  }

  if (attackTimer.current > 0) {
    attackTimer.current -= delta;
  }
  if (cooldown.current > 0) cooldown.current -= delta;

  return { jumped };
}

export function integrateFighterPosition(pos: Vec2, vel: Vec2, delta: number): void {
  pos[0] += vel[0] * delta;
  pos[1] += vel[1] * delta;
}

