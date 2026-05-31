import {
  AIR_MOVE_SPEED,
  CPU_AGGRESSIVE_MAX,
  CPU_AGGRESSIVE_MIN,
  CPU_ATTACK_COMMIT_S,
  CPU_DIRECTION_COMMIT_FRAMES,
  CPU_ERROR_RATE,
  CPU_JUMP_LEDGE_BUFFER,
  CPU_PASSIVE_MAX,
  CPU_PASSIVE_MIN,
  CPU_PASSIVE_SPACING,
  CPU_PASSIVE_SPEED,
  CPU_POST_HIT_APPROACH_LOCK_S,
  CPU_REACTION_DELAY_FRAMES,
  CPU_SPACING_DEADBAND,
  MOVE_SPEED_CPU,
  STAGE_HALF,
  STAGE_SURFACE_Y,
  WORLD_SCALE,
} from "./constants";
import { canAttackConnect } from "./attackHitboxes";
import {
  isPastLedge,
  ledgeOverlapSide,
  stageLedgeX,
} from "./ledgeHitboxes";
import { fighterFeetY, hasCpuJumpFooting, isOnStage } from "./stagePhysics";

import type { HorizontalIntent, Vec2 } from "./types";

export type CpuPhase = "passive" | "aggressive";

export type CpuFrameInput = {
  horizontal: number | null;
  heldIntent: HorizontalIntent;
  jump: boolean;
  attack: boolean;
  facing: number;
  phase: CpuPhase;
  phaseTimer: number;
};

const playerPosHistory: Vec2[] = [];
let cpuApproachLock = 0;
let cpuAttackCommit = 0;
let committedIntent: HorizontalIntent = 0;
let intentCommitFrames = 0;

export function resetCpuApproachLock(): void {
  cpuApproachLock = 0;
  cpuAttackCommit = 0;
}

export function notifyCpuAttackStarted(): void {
  cpuAttackCommit = Math.max(cpuAttackCommit, CPU_ATTACK_COMMIT_S);
}

export function tickCpuAttackCommit(delta: number): void {
  if (cpuAttackCommit > 0) {
    cpuAttackCommit = Math.max(0, cpuAttackCommit - delta);
  }
}

export function isCpuAttackCommitted(): boolean {
  return cpuAttackCommit > 0;
}

export function notifyCpuWasHit(hitstunSeconds: number): void {
  cpuApproachLock = Math.max(
    cpuApproachLock,
    CPU_POST_HIT_APPROACH_LOCK_S,
    hitstunSeconds,
  );
}

export function tickCpuApproachLock(delta: number): void {
  if (cpuApproachLock > 0) {
    cpuApproachLock = Math.max(0, cpuApproachLock - delta);
  }
}

export function recordPlayerPos(pos: Vec2): void {
  playerPosHistory.push([pos[0], pos[1]]);
  if (playerPosHistory.length > CPU_REACTION_DELAY_FRAMES + 1) {
    playerPosHistory.shift();
  }
}

function getDelayedPlayerPos(currentPos: Vec2): Vec2 {
  if (playerPosHistory.length < CPU_REACTION_DELAY_FRAMES) {
    return currentPos;
  }
  return playerPosHistory[0];
}

function shouldMakeError(): boolean {
  return Math.random() < CPU_ERROR_RATE;
}

function stabilizeIntent(
  desired: HorizontalIntent,
  absDx: number,
): HorizontalIntent {
  if (desired === 0) {
    committedIntent = 0;
    intentCommitFrames = 0;
    return 0;
  }

  const flipThreshold = CPU_PASSIVE_SPACING + CPU_SPACING_DEADBAND + 0.3;

  if (
    desired !== committedIntent &&
    committedIntent !== 0 &&
    intentCommitFrames > 0 &&
    absDx < flipThreshold
  ) {
    return committedIntent;
  }

  if (desired !== committedIntent) {
    committedIntent = desired;
    intentCommitFrames = CPU_DIRECTION_COMMIT_FRAMES;
  } else if (intentCommitFrames > 0) {
    intentCommitFrames -= 1;
  }

  return committedIntent;
}

export function randomPhaseDuration(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function tickCpuPhase(
  phase: CpuPhase,
  phaseTimer: number,
  delta: number,
  freeze = false,
): { phase: CpuPhase; phaseTimer: number } {
  if (freeze) {
    return { phase, phaseTimer };
  }

  let nextTimer = phaseTimer - delta;
  let nextPhase = phase;

  if (nextTimer <= 0) {
    nextPhase = phase === "passive" ? "aggressive" : "passive";
    nextTimer =
      nextPhase === "passive"
        ? randomPhaseDuration(CPU_PASSIVE_MIN, CPU_PASSIVE_MAX)
        : randomPhaseDuration(CPU_AGGRESSIVE_MIN, CPU_AGGRESSIVE_MAX);
  }

  return { phase: nextPhase, phaseTimer: nextTimer };
}

function cpuLedgeIntent(
  cpuPos: Vec2,
  cpuGrounded: boolean,
  cpuNeedsRecovery: boolean,
  phase: CpuPhase,
): HorizontalIntent {
  if (cpuGrounded) return 0;

  const wall = ledgeOverlapSide(cpuPos);
  if (wall === 0 || !isPastLedge(cpuPos, wall)) return 0;

  if (cpuNeedsRecovery || phase === "passive") {
    return Math.sign(stageLedgeX(wall) - cpuPos[0]) as HorizontalIntent;
  }
  return 0;
}

function retreatFromPlayer(
  dx: number,
  cpuVel: Vec2,
  absDx: number,
): number | null {
  const awayFromPlayer = -Math.sign(dx) * CPU_PASSIVE_SPEED;
  const knockedBack =
    cpuVel[0] * Math.sign(dx) < -0.5 && Math.abs(cpuVel[0]) > 1.5;
  if (absDx < CPU_PASSIVE_SPACING || knockedBack) {
    return awayFromPlayer;
  }
  return 0;
}

export function computeCpuInput(
  cpuPos: Vec2,
  cpuVel: Vec2,
  cpuGrounded: boolean,
  cpuHitstun: number,
  cpuCooldown: number,
  cpuAirJumps: number,
  playerPos: Vec2,
  phase: CpuPhase,
  attackCommitted = false,
): Omit<CpuFrameInput, "phase" | "phaseTimer"> {
  const perceivedPlayerPos = getDelayedPlayerPos(playerPos);

  const dx = perceivedPlayerPos[0] - cpuPos[0];
  const trueDx = playerPos[0] - cpuPos[0];
  const absDx = Math.abs(dx);

  const aggressive = phase === "aggressive" || attackCommitted;
  const cpuOnPlatform = cpuGrounded && isOnStage(cpuPos[0]);
  const cpuOffstage = !isOnStage(cpuPos[0]);
  const cpuNeedsRecovery =
    !cpuGrounded &&
    (cpuOffstage ||
      (cpuVel[1] < 0 &&
        Math.abs(cpuPos[0]) > STAGE_HALF - CPU_JUMP_LEDGE_BUFFER));

  const nearOwnEdge =
    Math.abs(cpuPos[0]) > STAGE_HALF * 0.75 &&
    Math.sign(cpuPos[0]) === Math.sign(dx);
  const playerIsAirborne =
    fighterFeetY(playerPos) > STAGE_SURFACE_Y + 0.05 * WORLD_SCALE;
  const suppressApproach =
    nearOwnEdge || (aggressive && playerIsAirborne && Math.abs(trueDx) < 1.5);

  const spacingLocked = cpuApproachLock > 0 || cpuHitstun > 0;
  const blockApproach = spacingLocked || suppressApproach;

  let horizontal: number | null = null;
  let heldIntent: HorizontalIntent = 0;

  const ledgeIntent = cpuLedgeIntent(
    cpuPos,
    cpuGrounded,
    cpuNeedsRecovery,
    phase,
  );

  if (ledgeIntent !== 0 && cpuHitstun <= 0) {
    heldIntent = ledgeIntent;
    horizontal = ledgeIntent * AIR_MOVE_SPEED * (cpuNeedsRecovery ? 0.5 : 0.35);
  } else if (cpuHitstun <= 0) {
    if (cpuOnPlatform) {
      if (aggressive) {
        if (blockApproach) {
          if (spacingLocked) {
            horizontal = retreatFromPlayer(dx, cpuVel, absDx);
          } else {
            horizontal = -Math.sign(cpuPos[0]) * CPU_PASSIVE_SPEED;
          }
        } else {
          horizontal =
            absDx < 0.05 ? 0 : Math.sign(dx) * MOVE_SPEED_CPU;
        }
      } else {
        if (spacingLocked) {
          horizontal = retreatFromPlayer(dx, cpuVel, absDx);
        } else if (absDx > CPU_PASSIVE_SPACING + CPU_SPACING_DEADBAND) {
          horizontal = Math.sign(dx) * CPU_PASSIVE_SPEED;
        } else if (absDx < CPU_PASSIVE_SPACING - CPU_SPACING_DEADBAND) {
          horizontal = -Math.sign(dx) * CPU_PASSIVE_SPEED;
        } else {
          horizontal = 0;
        }
      }
    } else if (cpuNeedsRecovery) {
      const towardStage = -cpuPos[0];
      if (towardStage !== 0) {
        heldIntent = Math.sign(towardStage) as HorizontalIntent;
        horizontal =
          Math.abs(towardStage) > 0.2
            ? heldIntent * AIR_MOVE_SPEED
            : null;
      }
    } else if (!cpuGrounded && isOnStage(cpuPos[0])) {
      if (aggressive && !blockApproach) {
        horizontal =
          absDx < 0.05 ? 0 : Math.sign(dx) * AIR_MOVE_SPEED * 0.65;
      }
    }

    if (horizontal !== null && horizontal !== 0) {
      const desired = Math.sign(horizontal) as HorizontalIntent;
      if (cpuNeedsRecovery) {
        heldIntent = desired;
      } else {
        heldIntent = stabilizeIntent(desired, absDx);
      }
      if (heldIntent === 0) {
        horizontal = 0;
      } else {
        horizontal = heldIntent * Math.abs(horizontal);
      }
    }
  }

  if (
    horizontal !== null &&
    horizontal !== 0 &&
    heldIntent !== 0 &&
    shouldMakeError()
  ) {
    horizontal = null;
  }

  const facing = cpuNeedsRecovery
    ? cpuPos[0] >= 0
      ? -1
      : 1
    : dx >= 0
      ? 1
      : -1;

  const cpuCanJump =
    cpuHitstun <= 0 &&
    cpuApproachLock <= 0 &&
    (cpuGrounded || cpuAirJumps > 0);

  const cpuCombatJump =
    aggressive &&
    cpuOnPlatform &&
    !blockApproach &&
    hasCpuJumpFooting(cpuPos[0]) &&
    fighterFeetY(playerPos) > STAGE_SURFACE_Y + 0.05 * WORLD_SCALE &&
    cpuVel[1] <= 0;

  const cpuRecoveryJump =
    cpuNeedsRecovery && cpuAirJumps > 0 && cpuVel[1] <= 0.5;

  const cpuWallJump =
    phase === "passive" &&
    !cpuGrounded &&
    ledgeIntent !== 0 &&
    Math.random() < 0.008;

  const jump = cpuCanJump && (cpuCombatJump || cpuRecoveryJump || cpuWallJump);

  const attack =
    aggressive &&
    cpuOnPlatform &&
    cpuApproachLock <= 0 &&
    canAttackConnect(cpuPos, playerPos, facing, "player") &&
    cpuCooldown <= 0 &&
    cpuHitstun <= 0;

  return { horizontal, heldIntent, jump, attack, facing };
}
