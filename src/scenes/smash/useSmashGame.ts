import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { usePrefersReducedMotion } from "../../stack/hooks/usePrefersReducedMotion";
import {
  WALL_STICK_HANG_CLIP_ID,
  WALL_STICK_HANG_FRAME,
  type ClipId,
} from "./characterClips";
import {
  applyBufferedComboLink,
  attackInputQueued,
  canBufferCombo,
  isAttackClipId,
  isAttackClipPlaying,
  nextAttackInCombo,
  queueAttackInput,
  resolveAttackPress,
  startComboEndCooldown,
  tickAttackInputBuffer,
  tickComboEndCooldown,
} from "./attackCombo";
import { isFighterMovementLocked } from "./attackHitboxes";
import { advanceClip, isOneShotClipComplete } from "./clipPlayback";
import { tryHit } from "./combat";
import {
  AIR_MOVE_SPEED,
  COMPLETE_DELAY_MS,
  CPU_COMBO_CHANCE,
  CPU_PASSIVE_MIN,
  CPU_STOCKS,
  GROUND_Y,
  INTRO_MS,
  INTRO_MS_REDUCED,
  KO_FADE_MS,
  KO_GRACE_AFTER_INTRO_S,
  MOVE_SPEED,
  PLAYER_STOCKS,
  SPAWN_X,
} from "./constants";
import {
  computeCpuInput,
  isCpuAttackCommitted,
  notifyCpuAttackStarted,
  notifyCpuWasHit,
  recordPlayerPos,
  resetCpuApproachLock,
  tickCpuApproachLock,
  tickCpuAttackCommit,
  tickCpuPhase,
  type CpuPhase,
} from "./cpu";
import type { HurtboxRole } from "./aabb";
import {
  applyFighterForces,
  integrateFighterPosition,
  syncMesh,
} from "./fighter";
import {
  clearSmashPhysicsWorld,
  createSmashPhysicsWorld,
  fighterBodyForRole,
  isFighterGrounded,
  applyGroundedVelocity,
  readFighterPositionFromBody,
  stepSmashPhysics,
  syncFighterToBody,
  syncGameStateFromPhysics,
  type SmashPhysicsWorld,
} from "./physicsWorld";
import { pickClip } from "./fighterPose";
import { horizontalIntent, useSmashKeyboard } from "./input";
import { isKo } from "./knockback";
import { respawnFighter } from "./respawn";
import { clampFeetToStage } from "./stagePhysics";
import type { HorizontalIntent, Vec2, Winner } from "./types";
import {
  createWallState,
  isWallHeld,
  onWallClipFinished,
  tickWallPhysics,
  tryLedgeGrabAfterMove,
  type WallState,
} from "./wallPhysics";

type UseSmashGameOptions = {
  displayed: boolean;
  paused: boolean;
  completing: boolean;
  onComplete: () => void;
};

type FighterClipState = {
  clipId: ClipId;
  clipTime: number;
  frameIndex: number;
  prevClip: ClipId;
};

function createClipState(): FighterClipState {
  return {
    clipId: "idle",
    clipTime: 0,
    frameIndex: 0,
    prevClip: "idle",
  };
}


function updateClip(
  clip: FighterClipState,
  wall: WallState,
  pose: Parameters<typeof pickClip>[0],
  reducedMotion: boolean,
  delta: number,
  comboBuffered?: RefLike<boolean>,
  attackConnected?: RefLike<boolean>,
  comboEndCooldown?: RefLike<number>,
  attackInputBuffer?: RefLike<number>,
) {
  const desired = pickClip(pose);
  let nextClip = desired;
  if (
    isAttackClipId(clip.clipId) &&
    desired !== "hurt" &&
    !isOneShotClipComplete(clip.clipId, clip.clipTime)
  ) {
    nextClip = clip.clipId;
  }

  if (
    clip.clipId === "jump" &&
    desired === "fall" &&
    !isOneShotClipComplete("jump", clip.clipTime)
  ) {
    nextClip = "jump";
  }

  if (isWallHeld(wall.wallPhase)) {
    clip.clipId = WALL_STICK_HANG_CLIP_ID;
    clip.frameIndex = WALL_STICK_HANG_FRAME;
    clip.clipTime = 0;
    if (wall.wallPhase === "enter") {
      wall.wallPhase = "hold";
    }
    return;
  }

  if (clip.prevClip !== nextClip) {
    clip.clipTime = 0;
    clip.prevClip = nextClip;
  }
  clip.clipId = nextClip;

  const adv = advanceClip(nextClip, clip.clipTime, delta, reducedMotion);
  clip.clipTime = adv.time;
  clip.frameIndex = adv.frameIndex;

  if (adv.finished) {
    if (
      isAttackClipId(clip.clipId) &&
      comboBuffered?.current &&
      nextAttackInCombo(clip.clipId)
    ) {
      const chained = nextAttackInCombo(clip.clipId)!;
      comboBuffered.current = false;
      if (attackConnected) attackConnected.current = false;
      clip.clipId = chained;
      clip.clipTime = 0;
      clip.prevClip = chained;
      const chainAdv = advanceClip(chained, 0, delta, reducedMotion);
      clip.clipTime = chainAdv.time;
      clip.frameIndex = chainAdv.frameIndex;
      return;
    }
    if (
      clip.clipId === "attack3" &&
      comboEndCooldown &&
      !comboBuffered?.current
    ) {
      startComboEndCooldown(comboEndCooldown);
      if (attackInputBuffer) attackInputBuffer.current = 0;
    }
    onWallClipFinished(wall);
  }
}

function syncAttackActive(
  clip: FighterClipState,
  attacking: RefLike<boolean>,
) {
  attacking.current = isAttackClipPlaying(clip.clipId, clip.clipTime);
}

export function useSmashGame({
  displayed,
  paused,
  completing,
  onComplete,
}: UseSmashGameOptions) {
  const reducedMotion = usePrefersReducedMotion();
  const introDoneRef = useRef(false);
  const [introDone, setIntroDone] = useState(false);

  const playerPos = useRef<Vec2>([-SPAWN_X, GROUND_Y]);
  const playerVel = useRef<Vec2>([0, 0]);
  const playerGrounded = useRef(true);
  const playerPercent = useRef(0);
  const playerAttacking = useRef(false);
  const playerAttackTimer = useRef(0);
  const playerCooldown = useRef(0);
  const playerFacing = useRef(1);
  const playerSpriteFacing = useRef(1);
  const playerAirJumps = useRef(1);
  const playerWall = useRef(createWallState());
  const playerClip = useRef(createClipState());

  const cpuPos = useRef<Vec2>([SPAWN_X, GROUND_Y]);
  const cpuVel = useRef<Vec2>([0, 0]);
  const cpuGrounded = useRef(true);
  const cpuPercent = useRef(0);
  const cpuAttacking = useRef(false);
  const cpuAttackTimer = useRef(0);
  const cpuCooldown = useRef(0);
  const cpuFacing = useRef(-1);
  const cpuSpriteFacing = useRef(-1);
  const cpuAirJumps = useRef(1);
  const cpuWall = useRef(createWallState());
  const cpuClip = useRef(createClipState());

  const hitstopTimer = useRef(0);
  const playerStocks = useRef(PLAYER_STOCKS);
  const cpuStocks = useRef(CPU_STOCKS);
  const stockKoActive = useRef(false);
  const stockKoTimer = useRef(0);
  const pendingMatchWinner = useRef<Winner | null>(null);
  const playerStockKoPending = useRef(false);
  const cpuStockKoPending = useRef(false);
  const playerAwaitingRespawn = useRef(false);
  const cpuAwaitingRespawn = useRef(false);
  const doneRef = useRef(false);
  const lastHorizontalRef = useRef<HorizontalIntent>(0);
  const onCompleteRef = useRef(onComplete);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const playerGroupRef = useRef<Group>(null);
  const cpuGroupRef = useRef<Group>(null);
  const playerHitFlash = useRef(0);
  const cpuHitFlash = useRef(0);
  const playerHitstun = useRef(0);
  const cpuHitstun = useRef(0);
  const playerAttackConnected = useRef(false);
  const playerComboBuffered = useRef(false);
  const playerAttackInputBuffer = useRef(0);
  const playerComboEndCooldown = useRef(0);
  const cpuAttackConnected = useRef(false);
  const cpuComboBuffered = useRef(false);
  const cpuComboIntent = useRef(false);
  const cpuComboEndCooldown = useRef(0);
  const cpuPhase = useRef<CpuPhase>("passive");
  const cpuPhaseTimer = useRef(CPU_PASSIVE_MIN);

  const playerClipIdRef = useRef<ClipId>("idle");
  const playerFrameRef = useRef(0);
  const cpuClipIdRef = useRef<ClipId>("idle");
  const cpuFrameRef = useRef(0);
  const physicsRef = useRef<SmashPhysicsWorld | null>(null);
  const koGraceTimer = useRef(0);
  const playerSpawnStable = useRef(false);

  const [displayPlayerPercent, setDisplayPlayerPercent] = useState(0);
  const [displayCpuPercent, setDisplayCpuPercent] = useState(0);
  const [displayPlayerStocks, setDisplayPlayerStocks] = useState(PLAYER_STOCKS);
  const [displayCpuStocks, setDisplayCpuStocks] = useState(CPU_STOCKS);
  const [showKo, setShowKo] = useState(false);
  const [winner, setWinner] = useState<Winner | null>(null);

  const keysRef = useSmashKeyboard(
    !paused && introDone,
    doneRef,
    lastHorizontalRef,
  );

  onCompleteRef.current = onComplete;
  const koFadeMs = reducedMotion ? 0 : KO_FADE_MS;

  useEffect(() => {
    if (!displayed || paused) return;

    introDoneRef.current = false;
    setIntroDone(false);
    playerSpawnStable.current = false;

    const duration = reducedMotion ? INTRO_MS_REDUCED : INTRO_MS;
    const timer = window.setTimeout(() => {
      introDoneRef.current = true;
      setIntroDone(true);
      koGraceTimer.current = KO_GRACE_AFTER_INTRO_S;
    }, duration);

    return () => window.clearTimeout(timer);
  }, [displayed, paused, reducedMotion]);

  useEffect(() => {
    return () => {
      if (completeTimerRef.current !== null) {
        clearTimeout(completeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!displayed) {
      if (physicsRef.current) {
        clearSmashPhysicsWorld(physicsRef.current);
        physicsRef.current = null;
      }
      return;
    }
    const pw = createSmashPhysicsWorld();
    physicsRef.current = pw;
    syncGameStateFromPhysics(
      pw,
      playerPos.current,
      cpuPos.current,
      playerVel.current,
      cpuVel.current,
    );
    koGraceTimer.current = KO_GRACE_AFTER_INTRO_S;
    playerSpawnStable.current = false;
    return () => {
      if (physicsRef.current) {
        clearSmashPhysicsWorld(physicsRef.current);
        physicsRef.current = null;
      }
    };
  }, [displayed]);

  const triggerKo = (who: Winner) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setShowKo(true);
    setWinner(who);
    completeTimerRef.current = window.setTimeout(() => {
      onCompleteRef.current();
    }, COMPLETE_DELAY_MS);
  };

  const finishStockKo = () => {
    stockKoActive.current = false;
    stockKoTimer.current = 0;
    setShowKo(false);

    const matchWinner = pendingMatchWinner.current;
    pendingMatchWinner.current = null;

    if (matchWinner) {
      triggerKo(matchWinner);
      return;
    }

    if (playerAwaitingRespawn.current) {
      playerAwaitingRespawn.current = false;
      playerStockKoPending.current = false;
      respawnFighter(
        -SPAWN_X,
        physicsRef.current,
        "player",
        playerPos,
        playerVel,
        playerGrounded,
        playerPercent,
        playerHitstun,
        playerHitFlash,
        playerAttacking,
        playerAttackTimer,
        playerCooldown,
        playerAirJumps,
        playerAttackConnected,
        playerWall,
        playerClip,
      );
      playerComboBuffered.current = false;
      playerAttackInputBuffer.current = 0;
      playerComboEndCooldown.current = 0;
      setDisplayPlayerPercent(0);
    }

    if (cpuAwaitingRespawn.current) {
      cpuAwaitingRespawn.current = false;
      cpuStockKoPending.current = false;
      respawnFighter(
        SPAWN_X,
        physicsRef.current,
        "cpu",
        cpuPos,
        cpuVel,
        cpuGrounded,
        cpuPercent,
        cpuHitstun,
        cpuHitFlash,
        cpuAttacking,
        cpuAttackTimer,
        cpuCooldown,
        cpuAirJumps,
        cpuAttackConnected,
        cpuWall,
        cpuClip,
      );
      cpuComboBuffered.current = false;
      cpuComboIntent.current = false;
      cpuComboEndCooldown.current = 0;
      resetCpuApproachLock();
      setDisplayCpuPercent(0);
    }
  };

  const handleStockKo = (loser: "player" | "cpu") => {
    if (stockKoActive.current || doneRef.current) return;

    stockKoActive.current = true;
    stockKoTimer.current = koFadeMs / 1000;
    setShowKo(true);

    if (loser === "player") {
      playerStocks.current -= 1;
      setDisplayPlayerStocks(playerStocks.current);
      playerAwaitingRespawn.current = playerStocks.current > 0;
      if (playerStocks.current <= 0) {
        pendingMatchWinner.current = "cpu";
      }
    } else {
      cpuStocks.current -= 1;
      setDisplayCpuStocks(cpuStocks.current);
      cpuAwaitingRespawn.current = cpuStocks.current > 0;
      if (cpuStocks.current <= 0) {
        pendingMatchWinner.current = "player";
      }
    }
  };

  const prepFighter = (
    pw: SmashPhysicsWorld,
    pos: Vec2,
    vel: Vec2,
    grounded: RefLike<boolean>,
    hitstun: RefLike<number>,
    attacking: RefLike<boolean>,
    attackTimer: RefLike<number>,
    cooldown: RefLike<number>,
    facing: RefLike<number>,
    spriteFacing: RefLike<number>,
    airJumps: RefLike<number>,
    attackConnected: RefLike<boolean>,
    wall: RefLike<WallState>,
    clip: RefLike<FighterClipState>,
    delta: number,
    horizontalVel: number | null,
    heldIntent: HorizontalIntent,
    jump: boolean,
    attack: boolean,
    role: HurtboxRole = "player",
  ) => {
    const wallHeld = isWallHeld(wall.current.wallPhase);

    const { jumpConsumed } = tickWallPhysics(
      wall.current,
      pos,
      vel,
      grounded.current,
      hitstun.current,
      heldIntent,
      jump,
      delta,
      spriteFacing,
    );

    const applyJump = jump && !jumpConsumed;
    const movementLocked = isFighterMovementLocked(
      clip.current.clipId,
      clip.current.frameIndex,
      attack,
    );
    applyFighterForces(
      pos,
      vel,
      grounded.current,
      delta,
      wallHeld ? null : horizontalVel,
      applyJump,
      attack,
      attacking,
      attackTimer,
      cooldown,
      facing,
      airJumps,
      attackConnected,
      {
        skipGravity: wallHeld,
        skipHorizontal: wallHeld,
        movementLocked,
        inHitstun: hitstun.current > 0,
        attackClipId: isAttackClipId(clip.current.clipId)
          ? clip.current.clipId
          : null,
        attackFrameIndex: clip.current.frameIndex,
      },
    );

    if (!wallHeld) {
      integrateFighterPosition(pos, vel, delta);
      clampFeetToStage(pos, vel);
    }

    const body = fighterBodyForRole(pw, role);
    syncFighterToBody(body, pos, vel, role, { static: wallHeld });
  };

  const postFighter = (
    pw: SmashPhysicsWorld,
    pos: Vec2,
    vel: Vec2,
    grounded: RefLike<boolean>,
    hitstun: RefLike<number>,
    facing: RefLike<number>,
    spriteFacing: RefLike<number>,
    airJumps: RefLike<number>,
    wall: RefLike<WallState>,
    heldIntent: HorizontalIntent,
    role: HurtboxRole = "player",
  ) => {
    const wallHeld = isWallHeld(wall.current.wallPhase);
    const body = fighterBodyForRole(pw, role);

    if (!wallHeld) {
      const prevPos: Vec2 = [pos[0], pos[1]];
      readFighterPositionFromBody(body, pos, role, prevPos);
      tryLedgeGrabAfterMove(
        wall.current,
        pos,
        vel,
        false,
        hitstun.current,
        heldIntent,
        spriteFacing,
      );
      if (!isWallHeld(wall.current.wallPhase)) {
        clampFeetToStage(pos, vel);
        grounded.current = isFighterGrounded(pw, role, pos, vel);
        applyGroundedVelocity(vel, grounded.current);
        if (grounded.current) {
          syncFighterToBody(body, pos, vel, role, { static: false });
          if (role === "player") playerSpawnStable.current = true;
        }
        if (grounded.current) airJumps.current = 1;
      } else {
        grounded.current = false;
        syncFighterToBody(body, pos, vel, role, { static: true });
      }
    } else {
      grounded.current = false;
      syncFighterToBody(body, pos, vel, role, { static: true });
    }

    if (wall.current.wallPhase === "none") {
      spriteFacing.current = facing.current;
    }
  };

  useFrame((_, delta) => {
    const frozen =
      paused || completing || doneRef.current || stockKoActive.current;

    syncMesh(
      playerGroupRef.current,
      playerPos.current,
      playerSpriteFacing.current,
      playerHitFlash.current,
      playerFacing.current,
    );
    syncMesh(
      cpuGroupRef.current,
      cpuPos.current,
      cpuSpriteFacing.current,
      cpuHitFlash.current,
      cpuFacing.current,
    );

    playerClipIdRef.current = playerClip.current.clipId;
    playerFrameRef.current = playerClip.current.frameIndex;
    cpuClipIdRef.current = cpuClip.current.clipId;
    cpuFrameRef.current = cpuClip.current.frameIndex;

    if (playerHitFlash.current > 0) playerHitFlash.current -= 1;
    if (cpuHitFlash.current > 0) cpuHitFlash.current -= 1;

    if (frozen || !introDoneRef.current) {
      if (stockKoActive.current && stockKoTimer.current > 0) {
        stockKoTimer.current = Math.max(0, stockKoTimer.current - delta);
        if (stockKoTimer.current <= 0) {
          finishStockKo();
        }
      }
      return;
    }

    if (hitstopTimer.current > 0) {
      hitstopTimer.current -= 1;
      return;
    }

    const keys = keysRef.current;
    const intent = horizontalIntent(keys, lastHorizontalRef.current);

    tickComboEndCooldown(playerComboEndCooldown, delta);
    tickComboEndCooldown(cpuComboEndCooldown, delta);
    tickAttackInputBuffer(playerAttackInputBuffer, delta);

    if (keys.attack && playerHitstun.current <= 0) {
      queueAttackInput(playerAttackInputBuffer);
    }

    applyBufferedComboLink(
      playerClip.current,
      playerComboBuffered,
      playerAttackInputBuffer,
    );

    const playerStartAttack = resolveAttackPress(
      attackInputQueued(playerAttackInputBuffer),
      playerClip.current,
      playerComboBuffered,
      playerComboEndCooldown,
      playerAttacking,
      playerCooldown,
    );

    if (playerStartAttack || playerComboBuffered.current) {
      playerAttackInputBuffer.current = 0;
    }
    const playerMoveLocked = isFighterMovementLocked(
      playerClip.current.clipId,
      playerClip.current.frameIndex,
      playerStartAttack,
    );

    let playerH: number | null = null;
    if (
      playerHitstun.current <= 0 &&
      !isWallHeld(playerWall.current.wallPhase) &&
      !playerMoveLocked
    ) {
      if (playerGrounded.current) {
        playerH = intent * MOVE_SPEED;
      } else if (intent !== 0) {
        playerH = intent * AIR_MOVE_SPEED;
      }
    }

    const playerCanJump =
      playerHitstun.current <= 0 &&
      (playerGrounded.current || playerAirJumps.current > 0);
    const playerJump = keys.jump && playerCanJump;
    if (playerJump) keys.jump = false;

    if (playerHitstun.current > 0) {
      playerHitstun.current = Math.max(0, playerHitstun.current - delta);
    }

    const playerControlX = playerHitstun.current > 0 ? null : playerH;
    const grabIntent =
      intent !== 0 ? intent : lastHorizontalRef.current;

    const pw = physicsRef.current;
    if (pw) {
      prepFighter(
        pw,
        playerPos.current,
        playerVel.current,
        playerGrounded,
        playerHitstun,
        playerAttacking,
        playerAttackTimer,
        playerCooldown,
        playerFacing,
        playerSpriteFacing,
        playerAirJumps,
        playerAttackConnected,
        playerWall,
        playerClip,
        delta,
        playerControlX,
        grabIntent,
        playerJump,
        playerStartAttack,
      );
    }

    updateClip(
      playerClip.current,
      playerWall.current,
      {
        hitstun: playerHitstun.current,
        hitFlash: playerHitFlash.current,
        wallPhase: playerWall.current.wallPhase,
        attacking: playerAttacking.current,
        attackClipId: isAttackClipId(playerClip.current.clipId)
          ? playerClip.current.clipId
          : playerAttacking.current
            ? "attack1"
            : undefined,
        grounded: playerGrounded.current,
        velX: playerVel.current[0],
        velY: playerVel.current[1],
        heldIntent: intent,
      },
      reducedMotion,
      delta,
      playerComboBuffered,
      playerAttackConnected,
      playerComboEndCooldown,
      playerAttackInputBuffer,
    );
    syncAttackActive(playerClip.current, playerAttacking);
    playerClipIdRef.current = playerClip.current.clipId;
    playerFrameRef.current = playerClip.current.frameIndex;

    recordPlayerPos(playerPos.current);
    if (keys.attack) keys.attack = false;

    if (cpuHitstun.current > 0) {
      cpuHitstun.current = Math.max(0, cpuHitstun.current - delta);
    }
    tickCpuApproachLock(delta);
    tickCpuAttackCommit(delta);

    const cpuInAttackString =
      isAttackClipId(cpuClip.current.clipId) ||
      cpuComboBuffered.current ||
      cpuAttacking.current;

    const phaseTick = tickCpuPhase(
      cpuPhase.current,
      cpuPhaseTimer.current,
      delta,
      cpuInAttackString || isCpuAttackCommitted(),
    );
    cpuPhase.current = phaseTick.phase;
    cpuPhaseTimer.current = phaseTick.phaseTimer;

    const cpuInput = computeCpuInput(
      cpuPos.current,
      cpuVel.current,
      cpuGrounded.current,
      cpuHitstun.current,
      cpuCooldown.current,
      cpuAirJumps.current,
      playerPos.current,
      cpuPhase.current,
      isCpuAttackCommitted(),
    );
    cpuFacing.current = cpuInput.facing;

    if (
      cpuComboIntent.current &&
      isAttackClipId(cpuClip.current.clipId) &&
      canBufferCombo(cpuClip.current.clipId, cpuClip.current.frameIndex)
    ) {
      cpuComboBuffered.current = true;
    }

    const cpuStartAttack = resolveAttackPress(
      cpuInput.attack && cpuHitstun.current <= 0,
      cpuClip.current,
      cpuComboBuffered,
      cpuComboEndCooldown,
      cpuAttacking,
      cpuCooldown,
    );

    if (cpuStartAttack) {
      notifyCpuAttackStarted();
      cpuComboIntent.current = Math.random() < CPU_COMBO_CHANCE;
    }

    if (pw) {
      prepFighter(
        pw,
        cpuPos.current,
        cpuVel.current,
        cpuGrounded,
        cpuHitstun,
        cpuAttacking,
        cpuAttackTimer,
        cpuCooldown,
        cpuFacing,
        cpuSpriteFacing,
        cpuAirJumps,
        cpuAttackConnected,
        cpuWall,
        cpuClip,
        delta,
        cpuInput.horizontal,
        cpuInput.heldIntent,
        cpuInput.jump,
        cpuStartAttack,
        "cpu",
      );

      stepSmashPhysics(pw, delta);

      postFighter(
        pw,
        playerPos.current,
        playerVel.current,
        playerGrounded,
        playerHitstun,
        playerFacing,
        playerSpriteFacing,
        playerAirJumps,
        playerWall,
        grabIntent,
      );
      postFighter(
        pw,
        cpuPos.current,
        cpuVel.current,
        cpuGrounded,
        cpuHitstun,
        cpuFacing,
        cpuSpriteFacing,
        cpuAirJumps,
        cpuWall,
        cpuInput.heldIntent,
        "cpu",
      );
    }

    updateClip(
      cpuClip.current,
      cpuWall.current,
      {
        hitstun: cpuHitstun.current,
        hitFlash: cpuHitFlash.current,
        wallPhase: cpuWall.current.wallPhase,
        attacking: cpuAttacking.current,
        attackClipId: isAttackClipId(cpuClip.current.clipId)
          ? cpuClip.current.clipId
          : cpuAttacking.current
            ? "attack1"
            : undefined,
        grounded: cpuGrounded.current,
        velX: cpuVel.current[0],
        velY: cpuVel.current[1],
        heldIntent: cpuInput.heldIntent,
      },
      reducedMotion,
      delta,
      cpuComboBuffered,
      cpuAttackConnected,
      cpuComboEndCooldown,
    );
    syncAttackActive(cpuClip.current, cpuAttacking);
    cpuClipIdRef.current = cpuClip.current.clipId;
    cpuFrameRef.current = cpuClip.current.frameIndex;

    if (
      !isAttackClipId(cpuClip.current.clipId) &&
      !cpuComboBuffered.current &&
      !cpuAttacking.current
    ) {
      cpuComboIntent.current = false;
    }

    if (
      tryHit(
        playerPos.current,
        playerSpriteFacing.current,
        playerClip.current.clipId,
        playerClip.current.frameIndex,
        playerAttacking.current,
        "cpu",
        playerAttackConnected,
        cpuPos.current,
        cpuVel,
        cpuPercent,
        cpuHitFlash,
        cpuHitstun,
        hitstopTimer,
        setDisplayCpuPercent,
        cpuGrounded,
      )
    ) {
      playerAttacking.current = false;
      playerAttackTimer.current = 0;
      playerComboBuffered.current = false;
      playerAttackInputBuffer.current = 0;
      playerClip.current.clipId = "idle";
      playerClip.current.clipTime = 0;
      playerClip.current.frameIndex = 0;
      playerClip.current.prevClip = "idle";
      notifyCpuWasHit(cpuHitstun.current);
    } else if (
      tryHit(
        cpuPos.current,
        cpuSpriteFacing.current,
        cpuClip.current.clipId,
        cpuClip.current.frameIndex,
        cpuAttacking.current,
        "player",
        cpuAttackConnected,
        playerPos.current,
        playerVel,
        playerPercent,
        playerHitFlash,
        playerHitstun,
        hitstopTimer,
        setDisplayPlayerPercent,
        playerGrounded,
      )
    ) {
      cpuAttacking.current = false;
      cpuAttackTimer.current = 0;
      cpuComboBuffered.current = false;
      cpuComboIntent.current = false;
      cpuComboEndCooldown.current = 0;
      cpuClip.current.clipId = "idle";
      cpuClip.current.clipTime = 0;
      cpuClip.current.frameIndex = 0;
      cpuClip.current.prevClip = "idle";
    }

    if (koGraceTimer.current > 0) {
      koGraceTimer.current = Math.max(0, koGraceTimer.current - delta);
    }

    if (
      koGraceTimer.current <= 0 &&
      playerSpawnStable.current &&
      isKo(playerPos.current, playerVel.current) &&
      !playerStockKoPending.current
    ) {
      playerStockKoPending.current = true;
      handleStockKo("player");
    } else if (
      koGraceTimer.current <= 0 &&
      isKo(cpuPos.current, cpuVel.current) &&
      !cpuStockKoPending.current
    ) {
      cpuStockKoPending.current = true;
      handleStockKo("cpu");
    }

    if (stockKoActive.current) {
      stockKoTimer.current = Math.max(0, stockKoTimer.current - delta);
      if (stockKoTimer.current <= 0) {
        finishStockKo();
      }
      return;
    }

    const pPct = Math.round(playerPercent.current);
    const cPct = Math.round(cpuPercent.current);
    if (pPct !== displayPlayerPercent) setDisplayPlayerPercent(pPct);
    if (cPct !== displayCpuPercent) setDisplayCpuPercent(cPct);
  });

  return {
    introDone,
    showPlayfield: introDone,
    koFadeMs,
    reducedMotionBlink: !reducedMotion,
    displayPlayerPercent,
    displayCpuPercent,
    displayPlayerStocks,
    displayCpuStocks,
    showKo,
    winner,
    playerGroupRef,
    cpuGroupRef,
    playerPosRef: playerPos,
    cpuPosRef: cpuPos,
    playerClipIdRef,
    playerFrameRef,
    playerSpriteFacingRef: playerSpriteFacing,
    playerAttackingRef: playerAttacking,
    cpuAttackingRef: cpuAttacking,
    cpuClipIdRef,
    cpuFrameRef,
    cpuSpriteFacingRef: cpuSpriteFacing,
  };
}

type RefLike<T> = { current: T };
