import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Mesh } from "three";
import phoneArt from "../assets/phone.svg";
import { PLAYFIELD_SCREEN_FRAME_ID } from "../canvas/playfieldChrome";
import { usePlayfieldChromePortal } from "../canvas/PlayfieldChromePortal";
import { usePlayfieldCamera } from "../canvas/usePlayfieldCamera";
import type { MemorySceneProps } from "../stack/types";
import { colors } from "../theme/colors";
import { BlockMeshes } from "./angryBirds/BlockMeshes";
import { BreakParticleMeshes } from "./angryBirds/BreakParticleMeshes";
import { DebugHitboxes } from "./angryBirds/DebugHitboxes";
import { PigMesh } from "./angryBirds/PigMesh";
import { SlingBands } from "./angryBirds/SlingBands";
import { SlingLeftMesh } from "./angryBirds/SlingLeftMesh";
import { SlingMesh } from "./angryBirds/SlingMesh";
import {
  clearParticlePool,
  createParticlePool,
  spawnBirdDespawnBurst,
  tickBreakParticles,
} from "./angryBirds/breakParticles";
import {
  BIRD_HOP_ARC_HEIGHT,
  BIRD_HOP_DURATION_S,
  BIRD_RADIUS,
  COMPLETE_DELAY,
  DEBUG_HITBOXES,
  GROUND_HALF_H,
  GROUND_Y,
  LAUNCH_ORIGIN,
  LAUNCH_POWER,
  MAX_DRAG,
  MIN_DRAG,
  PLATFORM_H,
  PLATFORM_W,
  PLATFORM_X,
  PLATFORM_Y,
  RESERVE_BIRD_POSITIONS,
  RESERVE_QUEUE_SHIFT_DURATION_S,
  SETTLE_MS,
  STAR_REVEAL_INTERVAL,
  VICTORY_STARS,
  TRAIL_COUNT,
  TRAIL_DOT_OPACITY,
  TRAIL_DOT_RADIUS,
  TRAIL_FADE_RATE,
  TRAIL_SPAWN_INTERVAL,
  WORLD_H,
  WORLD_W,
  Z,
} from "./angryBirds/constants";
import {
  easeOutCubic,
  hopArcPosition,
} from "./angryBirds/reserveBirdHop";
import {
  allPigsDefeated,
  birdPos,
  createPhysicsWorld,
  destroyPhysicsWorld,
  isBirdSettled,
  launchBird,
  removeBird,
  stepPhysics,
  type PhysicsWorld,
} from "./angryBirds/physicsWorld";
import { clampDrag } from "./angryBirds/playfield";
import type { GameState, TrailSlot } from "./angryBirds/types";
import styles from "./AngryBirds.module.css";

function StarIcon({ revealed }: { revealed: boolean }) {
  return (
    <svg
      className={`${styles.star}${revealed ? ` ${styles.revealed}` : ""}`}
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path d="M12 2.5l2.9 6.5 7.1.6-5.4 4.7 1.7 6.9L12 17.8 5.7 21.2l1.7-6.9-5.4-4.7 7.1-.6L12 2.5z" />
    </svg>
  );
}

export default function AngryBirds({
  onComplete,
  paused,
  displayed,
  completing,
}: MemorySceneProps) {
  const getZoom = useCallback(
    (playW: number, playH: number) => Math.min(playW / WORLD_W, playH / WORLD_H),
    [],
  );
  usePlayfieldCamera(displayed, getZoom, 0);

  const gameState = useRef<GameState>("AIMING");
  const birdsRemaining = useRef(3);
  const doneRef = useRef(false);
  const settlingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scoringStarted = useRef(false);
  const scheduledTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const onCompleteRef = useRef(onComplete);

  const particlePool = useRef(createParticlePool());
  const physicsRef = useRef<PhysicsWorld | null>(null);
  const [physics, setPhysics] = useState<PhysicsWorld | null>(null);

  const pullRef = useRef<[number, number]>([0, 0]);
  const draggingRef = useRef(false);
  const trailSpawnAcc = useRef(0);
  const trailSlots = useRef<TrailSlot[]>(
    Array.from({ length: TRAIL_COUNT }, () => ({
      x: 0,
      y: 0,
      life: 0,
      fading: false,
    })),
  );
  const trailDotRefs = useRef<(Mesh | null)[]>([]);

  const [starsRevealed, setStarsRevealed] = useState(0);
  const [showStars, setShowStars] = useState(false);
  const [reserveBirdCount, setReserveBirdCount] = useState(2);

  const birdMeshRef = useRef<Mesh>(null);
  const reserveMeshRefs = useRef<(Mesh | null)[]>([null, null]);
  const hitMeshRef = useRef<Mesh>(null);
  const hopRef = useRef<{ elapsed: number } | null>(null);
  const queueShiftRef = useRef<{
    elapsed: number;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
  } | null>(null);

  onCompleteRef.current = onComplete;

  const rebuildPhysics = useCallback(() => {
    if (physicsRef.current) destroyPhysicsWorld(physicsRef.current);
    clearParticlePool(particlePool.current);
    const pw = createPhysicsWorld(particlePool.current);
    physicsRef.current = pw;
    setPhysics(pw);
  }, []);

  const clearScheduledTimers = () => {
    for (const id of scheduledTimers.current) window.clearTimeout(id);
    scheduledTimers.current = [];
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      scheduledTimers.current = scheduledTimers.current.filter((t) => t !== id);
      fn();
    }, ms);
    scheduledTimers.current.push(id);
    return id;
  };

  const setAimInput = (enabled: boolean) => {
    if (hitMeshRef.current) hitMeshRef.current.visible = enabled;
  };

  const placeBirdAtLaunch = () => {
    const mesh = birdMeshRef.current;
    if (!mesh) return;
    mesh.visible = true;
    mesh.position.set(LAUNCH_ORIGIN[0], LAUNCH_ORIGIN[1], Z.actors);
  };

  const syncReserveBirds = (birdsLeft: number) => {
    setReserveBirdCount(Math.max(0, birdsLeft - 1));
  };

  const layoutReserveMeshes = useCallback((count: number) => {
    for (let i = 0; i < reserveMeshRefs.current.length; i++) {
      const mesh = reserveMeshRefs.current[i];
      if (!mesh) continue;
      if (i < count) {
        const [x, y] = RESERVE_BIRD_POSITIONS[i];
        mesh.visible = true;
        mesh.position.set(x, y, Z.reserveBirds);
      } else {
        mesh.visible = false;
      }
    }
  }, []);

  const beginBirdHop = useCallback(() => {
    const [fromX, fromY] = RESERVE_BIRD_POSITIONS[0];
    hopRef.current = { elapsed: 0 };
    queueShiftRef.current = null;

    const birdMesh = birdMeshRef.current;
    if (birdMesh) {
      birdMesh.visible = true;
      birdMesh.position.set(fromX, fromY, Z.actors);
    }

    const shiftRear = birdsRemaining.current >= 2;
    if (shiftRear) {
      const [fx, fy] = RESERVE_BIRD_POSITIONS[1];
      const [tx, ty] = RESERVE_BIRD_POSITIONS[0];
      queueShiftRef.current = {
        elapsed: 0,
        fromX: fx,
        fromY: fy,
        toX: tx,
        toY: ty,
      };
      const front = reserveMeshRefs.current[0];
      const rear = reserveMeshRefs.current[1];
      if (front) front.visible = false;
      if (rear) {
        rear.visible = true;
        rear.position.set(fx, fy, Z.reserveBirds);
      }
    } else {
      layoutReserveMeshes(0);
    }

    gameState.current = "HOPPING";
    setAimInput(false);
  }, [layoutReserveMeshes]);

  const clearTrail = () => {
    trailSpawnAcc.current = 0;
    for (const slot of trailSlots.current) {
      slot.life = 0;
      slot.fading = false;
    }
    for (const mesh of trailDotRefs.current) {
      if (mesh) mesh.visible = false;
    }
  };

  const fadePreviousTrail = () => {
    trailSpawnAcc.current = 0;
    for (const slot of trailSlots.current) {
      if (slot.life > 0 && !slot.fading) slot.fading = true;
    }
  };

  const tickTrailFade = (delta: number) => {
    for (let i = 0; i < trailSlots.current.length; i++) {
      const slot = trailSlots.current[i];
      if (!slot.fading || slot.life <= 0) continue;
      slot.life -= delta * TRAIL_FADE_RATE;
      const mesh = trailDotRefs.current[i];
      if (!mesh) continue;
      if (slot.life <= 0) {
        slot.life = 0;
        slot.fading = false;
        mesh.visible = false;
        continue;
      }
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = slot.life * TRAIL_DOT_OPACITY;
    }
  };

  const spawnTrailDot = (x: number, y: number) => {
    const slots = trailSlots.current;
    const idx = slots.findIndex((s) => s.life <= 0);
    const slot = slots[idx >= 0 ? idx : 0];
    slot.x = x;
    slot.y = y;
    slot.life = 1;
    slot.fading = false;
    const mesh = trailDotRefs.current[idx >= 0 ? idx : 0];
    if (mesh) {
      mesh.position.set(x, y, Z.blocks);
      mesh.visible = true;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = TRAIL_DOT_OPACITY;
    }
  };

  const clearSettlingTimer = () => {
    if (settlingTimer.current !== null) {
      window.clearTimeout(settlingTimer.current);
      settlingTimer.current = null;
    }
  };

  const resetGame = useCallback(() => {
    clearSettlingTimer();
    clearScheduledTimers();
    gameState.current = "AIMING";
    birdsRemaining.current = 3;
    doneRef.current = false;
    scoringStarted.current = false;
    draggingRef.current = false;
    pullRef.current = [0, 0];
    clearTrail();
    setStarsRevealed(0);
    setShowStars(false);
    setReserveBirdCount(2);
    hopRef.current = null;
    queueShiftRef.current = null;
    setAimInput(true);
    placeBirdAtLaunch();
    layoutReserveMeshes(2);
    rebuildPhysics();
  }, [layoutReserveMeshes, rebuildPhysics]);

  const startScoring = useCallback(() => {
    if (scoringStarted.current) return;
    scoringStarted.current = true;
    gameState.current = "SCORING";
    draggingRef.current = false;
    pullRef.current = [0, 0];
    clearTrail();
    setAimInput(false);
    setReserveBirdCount(0);
    hopRef.current = null;
    queueShiftRef.current = null;
    layoutReserveMeshes(0);
    birdMeshRef.current && (birdMeshRef.current.visible = false);
    setShowStars(true);

    const pw = physicsRef.current;
    const earned = pw && allPigsDefeated(pw) ? VICTORY_STARS : 0;
    for (let i = 0; i < earned; i++) {
      schedule(() => setStarsRevealed(i + 1), i * STAR_REVEAL_INTERVAL);
    }
    schedule(
      () => {
        if (doneRef.current) return;
        doneRef.current = true;
        gameState.current = "DONE";
        onCompleteRef.current();
      },
      earned * STAR_REVEAL_INTERVAL + COMPLETE_DELAY,
    );
  }, [layoutReserveMeshes]);

  const afterSettle = useCallback(() => {
    birdsRemaining.current -= 1;
    syncReserveBirds(birdsRemaining.current);
    const pw = physicsRef.current;
    if ((pw && allPigsDefeated(pw)) || birdsRemaining.current <= 0) {
      startScoring();
      return;
    }
    beginBirdHop();
  }, [beginBirdHop, startScoring, layoutReserveMeshes]);

  const enterSettling = useCallback(() => {
    if (gameState.current === "SETTLING" || gameState.current === "SCORING") {
      return;
    }
    gameState.current = "SETTLING";
    draggingRef.current = false;
    pullRef.current = [0, 0];
    setAimInput(false);
    const pw = physicsRef.current;
    if (pw) {
      const pos = birdPos(pw) ?? {
        x: LAUNCH_ORIGIN[0],
        y: LAUNCH_ORIGIN[1],
      };
      spawnBirdDespawnBurst(particlePool.current, pos.x, pos.y);
      removeBird(pw);
    }
    if (birdMeshRef.current) birdMeshRef.current.visible = false;
    clearSettlingTimer();
    settlingTimer.current = window.setTimeout(() => {
      settlingTimer.current = null;
      afterSettle();
    }, SETTLE_MS);
  }, [afterSettle]);

  const { camera, gl, clock } = useThree();
  const unprojectVec = useRef(new THREE.Vector3());

  useEffect(() => {
    if (!displayed) return;
    if (physicsRef.current) {
      physicsRef.current.accumulatorMs = 0;
    }
  }, [displayed]);

  useEffect(() => {
    if (!displayed || gameState.current === "HOPPING") return;
    layoutReserveMeshes(reserveBirdCount);
  }, [displayed, reserveBirdCount, layoutReserveMeshes]);

  const launch = useCallback((vec: [number, number]) => {
    if (gameState.current !== "AIMING") return;

    const [dx, dy] = vec;
    const dragDist = Math.hypot(dx, dy);
    if (dragDist < MIN_DRAG) {
      pullRef.current = [0, 0];
      placeBirdAtLaunch();
      return;
    }

    const scale = dragDist / MAX_DRAG + 0.3;
    const vx = -dx * LAUNCH_POWER * scale;
    const vy = -dy * LAUNCH_POWER * scale;
    if (physicsRef.current) {
      launchBird(physicsRef.current, vx, vy);
    }
    clock.stop();
    clock.start();
    gameState.current = "FLYING";
    draggingRef.current = false;
    pullRef.current = [0, 0];
    fadePreviousTrail();
    birdMeshRef.current?.position.set(
      LAUNCH_ORIGIN[0],
      LAUNCH_ORIGIN[1],
      Z.actors,
    );
    spawnTrailDot(LAUNCH_ORIGIN[0], LAUNCH_ORIGIN[1]);
    setAimInput(false);
  }, [clock]);

  const updatePullFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);
      unprojectVec.current.set(ndcX, ndcY, 0).unproject(camera);
      pullRef.current = clampDrag(
        unprojectVec.current.x - LAUNCH_ORIGIN[0],
        unprojectVec.current.y - LAUNCH_ORIGIN[1],
      );
    },
    [camera, gl],
  );

  useEffect(() => {
    resetGame();
    return () => {
      if (physicsRef.current) {
        destroyPhysicsWorld(physicsRef.current);
        physicsRef.current = null;
        setPhysics(null);
      }
    };
  }, [resetGame]);

  useEffect(() => {
    return () => {
      clearSettlingTimer();
      clearScheduledTimers();
      draggingRef.current = false;
    };
  }, []);

  useFrame((_, delta) => {
    if (paused || completing || !displayed) return;

    tickBreakParticles(particlePool.current, delta);
    tickTrailFade(delta);

    const birdMesh = birdMeshRef.current;
    const state = gameState.current;
    const pw = physicsRef.current;

    if (state === "AIMING" && birdMesh) {
      const [dx, dy] = pullRef.current;
      birdMesh.position.set(
        LAUNCH_ORIGIN[0] + dx,
        LAUNCH_ORIGIN[1] + dy,
        Z.actors,
      );
      return;
    }

    if (state === "HOPPING" && birdMesh && hopRef.current) {
      hopRef.current.elapsed += delta;
      const t = Math.min(1, hopRef.current.elapsed / BIRD_HOP_DURATION_S);
      const { x, y } = hopArcPosition(
        RESERVE_BIRD_POSITIONS[0][0],
        RESERVE_BIRD_POSITIONS[0][1],
        LAUNCH_ORIGIN[0],
        LAUNCH_ORIGIN[1],
        t,
        BIRD_HOP_ARC_HEIGHT,
      );
      birdMesh.position.set(x, y, Z.actors);

      const shift = queueShiftRef.current;
      if (shift) {
        shift.elapsed += delta;
        const st = Math.min(1, shift.elapsed / RESERVE_QUEUE_SHIFT_DURATION_S);
        const e = easeOutCubic(st);
        const sx = shift.fromX + (shift.toX - shift.fromX) * e;
        const sy = shift.fromY + (shift.toY - shift.fromY) * e;
        reserveMeshRefs.current[1]?.position.set(sx, sy, Z.reserveBirds);
      }

      if (t >= 1) {
        hopRef.current = null;
        queueShiftRef.current = null;
        gameState.current = "AIMING";
        pullRef.current = [0, 0];
        placeBirdAtLaunch();
        layoutReserveMeshes(Math.max(0, birdsRemaining.current - 1));
        setAimInput(true);
      }
      return;
    }

    if (state === "SETTLING") {
      if (pw) stepPhysics(pw, delta);
      return;
    }

    if (state !== "FLYING" || !pw) return;

    stepPhysics(pw, delta);

    const pos = birdPos(pw);
    if (birdMesh && pos) {
      birdMesh.position.set(pos.x, pos.y, Z.actors);
    }

    trailSpawnAcc.current += delta;
    if (
      pos &&
      !pw.birdTrailStopped &&
      trailSpawnAcc.current >= TRAIL_SPAWN_INTERVAL
    ) {
      trailSpawnAcc.current = 0;
      spawnTrailDot(pos.x, pos.y);
    }

    if (isBirdSettled(pw)) {
      enterSettling();
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (paused || completing || !displayed || gameState.current !== "AIMING") {
      return;
    }
    e.stopPropagation();
    draggingRef.current = true;
    const pointerId = e.pointerId;
    updatePullFromClient(e.nativeEvent.clientX, e.nativeEvent.clientY);

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (!draggingRef.current || gameState.current !== "AIMING") return;
      updatePullFromClient(ev.clientX, ev.clientY);
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (!draggingRef.current) return;
      draggingRef.current = false;
      launch(pullRef.current);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  usePlayfieldChromePortal(
    () => (
      <div
        className={styles.overlay}
        style={{ opacity: displayed ? 1 : 0 }}
      >
        <div className={styles.phone}>
          <img className={styles.phoneArt} src={phoneArt} alt="" />
          <div id={PLAYFIELD_SCREEN_FRAME_ID} className={styles.screen}>
            {showStars ? (
              <div className={styles.stars}>
                {[0, 1, 2].map((i) => (
                  <StarIcon key={i} revealed={starsRevealed > i} />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    [displayed, showStars, starsRevealed],
  );

  return (
    <>
      <group visible={displayed}>
        <mesh position={[0, GROUND_Y, Z.ground]}>
          <planeGeometry args={[WORLD_W, GROUND_HALF_H * 2]} />
          <meshBasicMaterial color={colors.ink} transparent opacity={0.4} />
        </mesh>

        {[0, 1].map((i) => (
          <mesh
            key={i}
            ref={(mesh) => {
              reserveMeshRefs.current[i] = mesh;
            }}
            position={[
              RESERVE_BIRD_POSITIONS[i][0],
              RESERVE_BIRD_POSITIONS[i][1],
              Z.reserveBirds,
            ]}
          >
            <circleGeometry args={[BIRD_RADIUS, 24]} />
            <meshBasicMaterial color={colors.mist} />
          </mesh>
        ))}

        <mesh position={[PLATFORM_X, PLATFORM_Y, Z.platform]}>
          <planeGeometry args={[PLATFORM_W, PLATFORM_H]} />
          <meshBasicMaterial color={colors.ink} />
        </mesh>

        <Suspense fallback={null}>
          <SlingMesh />
          <SlingLeftMesh />
        </Suspense>

        <SlingBands
          pullRef={pullRef}
          draggingRef={draggingRef}
          gameStateRef={gameState}
        />

        <mesh
          ref={birdMeshRef}
          position={[LAUNCH_ORIGIN[0], LAUNCH_ORIGIN[1], Z.actors]}
        >
          <circleGeometry args={[BIRD_RADIUS, 24]} />
          <meshBasicMaterial color={colors.mist} />
        </mesh>

        {physics ? <BlockMeshes blocks={physics.blocks} /> : null}
        {physics ? <PigMesh pig={physics.pig} /> : null}

        <BreakParticleMeshes poolRef={particlePool} />

        {Array.from({ length: TRAIL_COUNT }, (_, i) => (
          <mesh
            key={i}
            ref={(mesh) => {
              trailDotRefs.current[i] = mesh;
            }}
            visible={false}
          >
            <circleGeometry args={[TRAIL_DOT_RADIUS, 8]} />
            <meshBasicMaterial color={colors.ink} transparent opacity={0} />
          </mesh>
        ))}

        <mesh
          ref={hitMeshRef}
          position={[0, 0, Z.aimHit]}
          onPointerDown={handlePointerDown}
        >
          <planeGeometry args={[WORLD_W, WORLD_H]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {DEBUG_HITBOXES && physics ? (
          <DebugHitboxes physics={physics} />
        ) : null}
      </group>
    </>
  );
}
