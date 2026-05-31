import type { ClipId } from "./characterClips";
import { GROUND_Y } from "./constants";
import type { HurtboxRole } from "./aabb";
import {
  resetFighterBody,
  type SmashPhysicsWorld,
} from "./physicsWorld";
import { clearWallState, type WallState } from "./wallPhysics";
import type { Vec2 } from "./types";

type ClipState = {
  clipId: ClipId;
  clipTime: number;
  frameIndex: number;
  prevClip: ClipId;
};

export function respawnFighter(
  spawnX: number,
  pw: SmashPhysicsWorld | null,
  role: HurtboxRole,
  pos: { current: Vec2 },
  vel: { current: Vec2 },
  grounded: { current: boolean },
  percent: { current: number },
  hitstun: { current: number },
  hitFlash: { current: number },
  attacking: { current: boolean },
  attackTimer: { current: number },
  cooldown: { current: number },
  airJumps: { current: number },
  attackConnected: { current: boolean },
  wall: { current: WallState },
  clip: { current: ClipState },
): void {
  pos.current = [spawnX, GROUND_Y];
  vel.current = [0, 0];
  grounded.current = true;
  percent.current = 0;
  hitstun.current = 0;
  hitFlash.current = 0;
  attacking.current = false;
  attackTimer.current = 0;
  cooldown.current = 0;
  airJumps.current = 1;
  attackConnected.current = false;
  clearWallState(wall.current);
  clip.current.clipId = "idle";
  clip.current.clipTime = 0;
  clip.current.frameIndex = 0;
  clip.current.prevClip = "idle";
  if (pw) resetFighterBody(pw, role, spawnX);
}
