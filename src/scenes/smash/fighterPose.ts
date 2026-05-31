import { isAttackClipId } from "./attackCombo";
import { WALL_STICK_HANG_CLIP_ID, type ClipId } from "./characterClips";
import { FALL_CLIP_VEL, MOVE_SPEED } from "./constants";
import type { HorizontalIntent } from "./types";
import type { WallPhase } from "./wallPhysics";

export type PoseInput = {
  hitstun: number;
  hitFlash: number;
  wallPhase: WallPhase;
  attacking: boolean;
  attackClipId?: ClipId;
  grounded: boolean;
  velX: number;
  velY: number;
  heldIntent: HorizontalIntent;
};

export function pickClip(input: PoseInput): ClipId {
  if (input.hitstun > 0 || input.hitFlash > 0) return "hurt";

  switch (input.wallPhase) {
    case "jumpOff":
      return "wallJumpOff";
    case "dropOff":
      return "wallStickOff";
    case "enter":
    case "hold":
      return WALL_STICK_HANG_CLIP_ID;
    default:
      break;
  }

  if (input.attacking) {
    if (input.attackClipId && isAttackClipId(input.attackClipId)) {
      return input.attackClipId;
    }
    return "attack1";
  }

  if (!input.grounded) {
    if (input.velY < FALL_CLIP_VEL) return "fall";
    return "jump";
  }

  const speed = Math.abs(input.velX);
  if (speed >= MOVE_SPEED * 0.85) return "run";
  if (speed > 0.15) return "walk";
  return "idle";
}
