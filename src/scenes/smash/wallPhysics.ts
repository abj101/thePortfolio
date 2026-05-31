import {
  JUMP_FORCE,
  LAND_SURFACE_EPS,
  STAGE_SURFACE_Y,
  WALL_ATTACH_MAX_VY,
  WALL_COYOTE_S,
  WALL_JUMP_H,
  WALL_REGRAB_LOCK_S,
} from "./constants";
import { fighterFeetY, isOnStage } from "./stagePhysics";
import {
  canLedgeGrab,
  intentAwayFromLedge,
  maintainLedgeHang,
  snapToLedge,
  type LedgeSide,
} from "./ledgeHitboxes";
import type { HorizontalIntent, Vec2 } from "./types";

export type WallSide = LedgeSide;
export type WallPhase = "none" | "enter" | "hold" | "jumpOff" | "dropOff";

export type WallState = {
  wallSide: WallSide;
  wallPhase: WallPhase;
  wallCoyoteTimer: number;
  lastWallSide: WallSide;
  wallRegrabTimer: number;
};

export function createWallState(): WallState {
  return {
    wallSide: 0,
    wallPhase: "none",
    wallCoyoteTimer: 0,
    lastWallSide: 0,
    wallRegrabTimer: 0,
  };
}

export function clearWallState(state: WallState): void {
  state.wallSide = 0;
  state.wallPhase = "none";
  state.wallRegrabTimer = 0;
}

export function spriteFacingForWall(wallSide: WallSide): number {
  return wallSide === 0 ? 1 : -wallSide;
}

export function isWallHeld(phase: WallPhase): boolean {
  return phase === "enter" || phase === "hold";
}

export function tickWallPhysics(
  state: WallState,
  pos: Vec2,
  vel: Vec2,
  grounded: boolean,
  hitstun: number,
  heldIntent: HorizontalIntent,
  jumpPressed: boolean,
  delta: number,
  spriteFacing: { current: number },
): {
  skipFloorIntegrate: boolean;
  jumpConsumed: boolean;
} {
  let jumpConsumed = false;

  if (state.wallCoyoteTimer > 0) {
    state.wallCoyoteTimer = Math.max(0, state.wallCoyoteTimer - delta);
  }
  if (state.wallRegrabTimer > 0) {
    state.wallRegrabTimer = Math.max(0, state.wallRegrabTimer - delta);
  }

  if (hitstun > 0 && state.wallPhase !== "none") {
    clearWallState(state);
  }

  if (isWallHeld(state.wallPhase) && grounded) {
    const feet = fighterFeetY(pos);
    if (
      isOnStage(pos[0]) &&
      feet <= STAGE_SURFACE_Y + LAND_SURFACE_EPS
    ) {
      clearWallState(state);
    }
  }

  const canWallJump =
    jumpPressed &&
    (state.wallPhase === "hold" ||
      (state.wallCoyoteTimer > 0 && state.lastWallSide !== 0));

  if (canWallJump) {
    const side = state.wallSide !== 0 ? state.wallSide : state.lastWallSide;
    state.wallPhase = "jumpOff";
    state.wallSide = side;
    state.lastWallSide = side;
    vel[0] = -side * WALL_JUMP_H;
    vel[1] = JUMP_FORCE;
    spriteFacing.current = spriteFacingForWall(side);
    state.wallCoyoteTimer = 0;
    state.wallRegrabTimer = WALL_REGRAB_LOCK_S;
    jumpConsumed = true;
    return { skipFloorIntegrate: true, jumpConsumed };
  }

  if (state.wallPhase === "hold" || state.wallPhase === "enter") {
    const side = state.wallSide;
    vel[0] = 0;
    vel[1] = 0;
    spriteFacing.current = spriteFacingForWall(side);

    maintainLedgeHang(pos, side);

    if (intentAwayFromLedge(heldIntent, pos, side)) {
      state.lastWallSide = side;
      state.wallCoyoteTimer = WALL_COYOTE_S;
      state.wallRegrabTimer = WALL_REGRAB_LOCK_S;
      state.wallPhase = "dropOff";
      state.wallSide = 0;
    }

    return { skipFloorIntegrate: true, jumpConsumed };
  }

  if (state.wallPhase === "jumpOff" || state.wallPhase === "dropOff") {
    return { skipFloorIntegrate: false, jumpConsumed };
  }

  if (
    !grounded &&
    hitstun <= 0 &&
    vel[1] <= WALL_ATTACH_MAX_VY &&
    state.wallRegrabTimer <= 0
  ) {
    const side = canLedgeGrab(pos, heldIntent);
    if (side !== 0) {
      attachToLedge(state, pos, vel, side, spriteFacing);
      return { skipFloorIntegrate: true, jumpConsumed };
    }
  }

  return { skipFloorIntegrate: false, jumpConsumed };
}

export function onWallClipFinished(state: WallState): void {
  if (state.wallPhase === "jumpOff" || state.wallPhase === "dropOff") {
    state.wallPhase = "none";
    state.wallSide = 0;
  }
}

function attachToLedge(
  state: WallState,
  pos: Vec2,
  vel: Vec2,
  side: LedgeSide,
  spriteFacing: { current: number },
): void {
  state.wallSide = side;
  state.wallPhase = "hold";
  state.lastWallSide = side;
  vel[0] = 0;
  vel[1] = 0;
  spriteFacing.current = spriteFacingForWall(side);
  snapToLedge(pos, side);
}

export function tryLedgeGrabAfterMove(
  state: WallState,
  pos: Vec2,
  vel: Vec2,
  grounded: boolean,
  hitstun: number,
  heldIntent: HorizontalIntent,
  spriteFacing: { current: number },
): void {
  if (state.wallPhase !== "none" && state.wallPhase !== "dropOff") return;
  if (grounded || hitstun > 0 || vel[1] > WALL_ATTACH_MAX_VY) return;
  if (state.wallRegrabTimer > 0) return;

  const side = canLedgeGrab(pos, heldIntent);
  if (side !== 0) {
    attachToLedge(state, pos, vel, side, spriteFacing);
  }
}
