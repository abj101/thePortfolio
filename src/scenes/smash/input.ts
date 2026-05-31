import { useEffect, useRef, type RefObject } from "react";
import type { HorizontalIntent, Keys } from "./types";

export function horizontalIntent(
  keys: Keys,
  lastDirection: HorizontalIntent,
): HorizontalIntent {
  if (keys.left && keys.right) return lastDirection;
  if (keys.left) return -1;
  if (keys.right) return 1;
  return 0;
}

export function useSmashKeyboard(
  enabled: boolean,
  doneRef: RefObject<boolean>,
  lastHorizontalRef: RefObject<HorizontalIntent>,
) {
  const keysRef = useRef<Keys>({
    left: false,
    right: false,
    jump: false,
    attack: false,
  });

  useEffect(() => {
    if (!enabled) return;

    const setKey = (event: KeyboardEvent, down: boolean) => {
      if (doneRef.current) return;
      switch (event.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          keysRef.current.left = down;
          if (down) lastHorizontalRef.current = -1;
          else if (!keysRef.current.right) lastHorizontalRef.current = 0;
          else lastHorizontalRef.current = 1;
          event.preventDefault();
          break;
        case "ArrowRight":
        case "d":
        case "D":
          keysRef.current.right = down;
          if (down) lastHorizontalRef.current = 1;
          else if (!keysRef.current.left) lastHorizontalRef.current = 0;
          else lastHorizontalRef.current = -1;
          event.preventDefault();
          break;
        case " ":
        case "ArrowUp":
          keysRef.current.jump = down;
          event.preventDefault();
          break;
        case "w":
        case "W":
          keysRef.current.attack = down;
          event.preventDefault();
          break;
        default:
          break;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => setKey(e, true);
    const onKeyUp = (e: KeyboardEvent) => setKey(e, false);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [enabled, doneRef, lastHorizontalRef]);

  return keysRef;
}
