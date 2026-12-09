import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import { VscDebugRestart } from "react-icons/vsc";
import type { Mesh, MeshBasicMaterial } from "three";
import nokiaArt from "../assets/Nokia.svg?raw";
import { PLAYFIELD_SCREEN_FRAME_ID } from "../canvas/playfieldChrome";
import { usePlayfieldBackdropPortal, usePlayfieldChromePortal } from "../canvas/PlayfieldChromePortal";
import { usePlayfieldCamera } from "../canvas/usePlayfieldCamera";
import type { MemorySceneProps } from "../stack/types";
import { colors, inkMuted } from "../theme/colors";
import styles from "./Snake.module.css";

const GRID_SIZE = 16;
const CELL = 1;
const TICK = 0.15;
const APPLES_TO_WIN = 3;
const COMPLETE_DELAY = 400;
const DEAD_FLASH_INTERVAL = 0.14;
const DEAD_FLASH_COUNT = 3;
const DEAD_FLASH_DURATION = DEAD_FLASH_COUNT * DEAD_FLASH_INTERVAL * 2;
const DEAD_FADE_DURATION = 0.45;
const SEGMENT_SIZE = 0.85;
const APPLE_OUTER_SIZE = SEGMENT_SIZE;
const APPLE_INNER_SIZE = 0.52;
const MAX_BODY_SEGMENTS = 5;
const GRID_VIEW_INSET = 0;

const INITIAL_SNAKE: [number, number][] = [
  [8, 8],
  [8, 7],
  [8, 6],
];
const INITIAL_DIR: [number, number] = [0, 1];

const COLORS = {
  snake: colors.ink,
  eyes: colors.paper,
  appleOuter: inkMuted,
  appleInner: colors.paper,
} as const;

type Vec2 = [number, number];

function toWorld(x: number, y: number): [number, number] {
  const wx = (x - GRID_SIZE / 2 + 0.5) * CELL;
  const wy = -(y - GRID_SIZE / 2 + 0.5) * CELL;
  return [wx, wy];
}

function spawnApple(snake: Vec2[]): Vec2 {
  const occupied = new Set(snake.map(([sx, sy]) => `${sx},${sy}`));
  let pos: Vec2;
  do {
    pos = [
      Math.floor(Math.random() * GRID_SIZE),
      Math.floor(Math.random() * GRID_SIZE),
    ];
  } while (occupied.has(`${pos[0]},${pos[1]}`));
  return pos;
}

function isOpposite(a: Vec2, b: Vec2): boolean {
  return a[0] === -b[0] && a[1] === -b[1];
}

function isOutOfBounds([x, y]: Vec2): boolean {
  return x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE;
}

function gridForwardToWorld([dx, dy]: Vec2): Vec2 {
  return [dx, -dy];
}

type DeathPhase = "flash" | "fade" | "restart";

function getDeathVisuals(elapsed: number): {
  phase: DeathPhase;
  snakeVisible: boolean;
  opacity: number;
} {
  if (elapsed < DEAD_FLASH_DURATION) {
    return {
      phase: "flash",
      snakeVisible: Math.floor(elapsed / DEAD_FLASH_INTERVAL) % 2 === 0,
      opacity: 1,
    };
  }
  if (elapsed < DEAD_FLASH_DURATION + DEAD_FADE_DURATION) {
    const t = (elapsed - DEAD_FLASH_DURATION) / DEAD_FADE_DURATION;
    return { phase: "fade", snakeVisible: true, opacity: 1 - t };
  }
  return { phase: "restart", snakeVisible: false, opacity: 0 };
}

function directionFromKey(key: string, code: string): Vec2 | null {
  switch (key) {
    case "ArrowUp":
    case "w":
    case "W":
      return [0, -1];
    case "ArrowDown":
    case "s":
    case "S":
      return [0, 1];
    case "ArrowLeft":
    case "a":
    case "A":
      return [-1, 0];
    case "ArrowRight":
    case "d":
    case "D":
      return [1, 0];
    default:
      break;
  }

  switch (code) {
    case "ArrowUp":
      return [0, -1];
    case "ArrowDown":
      return [0, 1];
    case "ArrowLeft":
      return [-1, 0];
    case "ArrowRight":
      return [1, 0];
    default:
      return null;
  }
}

export default function Snake({
  onComplete,
  soundEnabled: _soundEnabled,
  onToggleSound: _onToggleSound,
  paused,
  displayed,
}: MemorySceneProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const getZoom = useCallback(
    (playW: number, playH: number) =>
      Math.min(playW, playH) / (GRID_SIZE + GRID_VIEW_INSET * 2),
    [],
  );
  usePlayfieldCamera(displayed, getZoom);

  const snakeRef = useRef<Vec2[]>(INITIAL_SNAKE.map((seg) => [...seg]));
  const dirRef = useRef<Vec2>([...INITIAL_DIR]);
  const nextDirRef = useRef<Vec2>([...INITIAL_DIR]);
  const accumRef = useRef(0);
  const appleRef = useRef<Vec2>(spawnApple(INITIAL_SNAKE));
  const applesRef = useRef(0);
  const doneRef = useRef(false);
  const deadRef = useRef(false);
  const deadElapsedRef = useRef(0);
  const restartOfferedRef = useRef(false);
  const [showRestart, setShowRestart] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const headRef = useRef<Mesh>(null);
  const bodyRefs = useRef<(Mesh | null)[]>([]);
  const eyeLeftRef = useRef<Mesh>(null);
  const eyeRightRef = useRef<Mesh>(null);
  const appleOuterRef = useRef<Mesh>(null);
  const appleInnerRef = useRef<Mesh>(null);

  const { gl } = useThree();
  onCompleteRef.current = onComplete;

  const setMeshOpacity = (mesh: Mesh | null, opacity: number) => {
    if (!mesh) return;
    const mat = mesh.material as MeshBasicMaterial;
    mat.transparent = true;
    mat.opacity = opacity;
  };

  const setSnakeAppleOpacity = (opacity: number) => {
    setMeshOpacity(headRef.current, opacity);
    setMeshOpacity(eyeLeftRef.current, opacity);
    setMeshOpacity(eyeRightRef.current, opacity);
    for (const mesh of bodyRefs.current) {
      setMeshOpacity(mesh, opacity);
    }
    setMeshOpacity(appleOuterRef.current, opacity);
    setMeshOpacity(appleInnerRef.current, opacity);
  };

  const resetGame = useCallback(() => {
    snakeRef.current = INITIAL_SNAKE.map((seg) => [...seg]);
    dirRef.current = [...INITIAL_DIR];
    nextDirRef.current = [...INITIAL_DIR];
    accumRef.current = 0;
    appleRef.current = spawnApple(snakeRef.current);
    applesRef.current = 0;
    deadRef.current = false;
    deadElapsedRef.current = 0;
    restartOfferedRef.current = false;
    setShowRestart(false);
    setSnakeAppleOpacity(1);
  }, []);

  const handleRestart = useCallback(() => {
    resetGame();
    gl.domElement.focus({ preventScroll: true });
  }, [gl, resetGame]);

  useEffect(() => {
    if (paused) return;

    const canvas = gl.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "Snake playfield");
    canvas.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (doneRef.current || deadRef.current) return;

      const next = directionFromKey(event.key, event.code);
      if (!next) return;

      event.preventDefault();
      event.stopPropagation();

      const applied = dirRef.current;
      if (isOpposite(next, applied)) return;
      nextDirRef.current = next;
    };

    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      document.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, [gl, paused]);

  useEffect(() => {
    return () => {
      if (completeTimerRef.current !== null) {
        clearTimeout(completeTimerRef.current);
      }
    };
  }, []);

  const syncMeshes = () => {
    const deathVisuals = deadRef.current
      ? getDeathVisuals(deadElapsedRef.current)
      : null;
    const snakeVisible = deathVisuals ? deathVisuals.snakeVisible : true;
    const playOpacity = deathVisuals ? deathVisuals.opacity : 1;

    const snake = snakeRef.current;
    const head = snake[0];
    if (head && headRef.current) {
      const [hx, hy] = toWorld(head[0], head[1]);
      headRef.current.position.set(hx, hy, 0.01);
      headRef.current.visible = snakeVisible;
    }

    const [fwdX, fwdY] = gridForwardToWorld(dirRef.current);
    const perpX = -fwdY;
    const perpY = fwdX;
    const eyeForward = 0.18;
    const eyeSpread = 0.14;

    if (eyeLeftRef.current) {
      eyeLeftRef.current.position.set(
        fwdX * eyeForward + perpX * eyeSpread,
        fwdY * eyeForward + perpY * eyeSpread,
        0.02,
      );
      eyeLeftRef.current.visible = snakeVisible;
    }
    if (eyeRightRef.current) {
      eyeRightRef.current.position.set(
        fwdX * eyeForward - perpX * eyeSpread,
        fwdY * eyeForward - perpY * eyeSpread,
        0.02,
      );
      eyeRightRef.current.visible = snakeVisible;
    }

    for (let i = 0; i < bodyRefs.current.length; i++) {
      const mesh = bodyRefs.current[i];
      const segment = snake[i + 1];
      if (!mesh) continue;
      if (!segment) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = snakeVisible;
      const [bx, by] = toWorld(segment[0], segment[1]);
      mesh.position.set(bx, by, 0);
    }

    if (deadRef.current) {
      setSnakeAppleOpacity(playOpacity);
    }

    const apple = appleRef.current;
    if (appleOuterRef.current && appleInnerRef.current) {
      const [ax, ay] = toWorld(apple[0], apple[1]);
      appleOuterRef.current.position.set(ax, ay, 0.02);
      appleInnerRef.current.position.set(ax, ay, 0.03);
      const showApple =
        applesRef.current < APPLES_TO_WIN &&
        !doneRef.current &&
        (!deadRef.current ||
          deathVisuals?.phase === "flash" ||
          deathVisuals?.phase === "fade");
      appleOuterRef.current.visible = showApple;
      appleInnerRef.current.visible = showApple;
    }
  };

  useFrame((_, delta) => {
    if (paused) return;

    if (deadRef.current) {
      deadElapsedRef.current += delta;
      const deathVisuals = getDeathVisuals(deadElapsedRef.current);
      if (deathVisuals.phase === "restart" && !restartOfferedRef.current) {
        restartOfferedRef.current = true;
        setShowRestart(true);
      }
      syncMeshes();
      return;
    }

    syncMeshes();

    if (doneRef.current) return;

    accumRef.current += delta;
    if (accumRef.current < TICK) return;
    accumRef.current -= TICK;

    dirRef.current = [...nextDirRef.current];
    const [dx, dy] = dirRef.current;
    const head = snakeRef.current[0];
    const newHead: Vec2 = [head[0] + dx, head[1] + dy];

    if (isOutOfBounds(newHead)) {
      deadRef.current = true;
      deadElapsedRef.current = 0;
      restartOfferedRef.current = false;
      setShowRestart(false);
      syncMeshes();
      return;
    }

    const ateApple =
      newHead[0] === appleRef.current[0] && newHead[1] === appleRef.current[1];

    snakeRef.current = [newHead, ...snakeRef.current];

    if (ateApple) {
      applesRef.current += 1;

      if (applesRef.current >= APPLES_TO_WIN) {
        doneRef.current = true;
        completeTimerRef.current = setTimeout(() => {
          onCompleteRef.current();
        }, COMPLETE_DELAY);
      } else {
        appleRef.current = spawnApple(snakeRef.current);
      }
    } else {
      snakeRef.current = snakeRef.current.slice(0, -1);
    }

    syncMeshes();
  });

  usePlayfieldBackdropPortal(
    () => (
      <div
        className={styles.overlay}
        style={{ opacity: displayed ? 1 : 0 }}
      >
        <div className={styles.shell}>
          <div className={styles.phone}>
            <div
              className={styles.phoneArt}
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: nokiaArt }}
            />
          </div>
          <div className={styles.frameBacking} aria-hidden="true" />
        </div>
      </div>
    ),
    [displayed],
  );

  usePlayfieldChromePortal(
    () => (
      <div
        className={styles.overlay}
        style={{ opacity: displayed ? 1 : 0 }}
      >
        <div className={styles.shell}>
          <div
            id={PLAYFIELD_SCREEN_FRAME_ID}
            ref={frameRef}
            className={styles.frame}
            aria-hidden="true"
          />
          {showRestart ? (
            <button
              type="button"
              className={styles.restart}
              onClick={handleRestart}
              aria-label="Restart game"
            >
              <VscDebugRestart className={styles.restartIcon} aria-hidden />
            </button>
          ) : null}
        </div>
      </div>
    ),
    [displayed, showRestart, handleRestart],
  );

  return (
    <>
      <group visible={displayed}>
      <mesh ref={headRef}>
        <planeGeometry args={[SEGMENT_SIZE, SEGMENT_SIZE]} />
        <meshBasicMaterial color={COLORS.snake} transparent />
        <mesh ref={eyeLeftRef}>
          <planeGeometry args={[0.1, 0.1]} />
          <meshBasicMaterial color={COLORS.eyes} transparent />
        </mesh>
        <mesh ref={eyeRightRef}>
          <planeGeometry args={[0.1, 0.1]} />
          <meshBasicMaterial color={COLORS.eyes} transparent />
        </mesh>
      </mesh>

      {Array.from({ length: MAX_BODY_SEGMENTS }, (_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            bodyRefs.current[index] = mesh;
          }}
          visible={false}
        >
          <planeGeometry args={[SEGMENT_SIZE, SEGMENT_SIZE]} />
          <meshBasicMaterial color={COLORS.snake} transparent />
        </mesh>
      ))}

      <mesh ref={appleOuterRef}>
        <planeGeometry args={[APPLE_OUTER_SIZE, APPLE_OUTER_SIZE]} />
        <meshBasicMaterial color={COLORS.appleOuter} transparent />
      </mesh>
      <mesh ref={appleInnerRef}>
        <planeGeometry args={[APPLE_INNER_SIZE, APPLE_INNER_SIZE]} />
        <meshBasicMaterial color={COLORS.appleInner} transparent />
      </mesh>
      </group>
    </>
  );
}
