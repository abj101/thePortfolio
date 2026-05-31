import { create } from "zustand";

import { HUB_INDEX, MEMORY_CONFIGS } from "./MEMORY_CONFIGS";

import type { StackPhase } from "./types";



type StackState = {

  currentIndex: number;

  phase: StackPhase;

  soundEnabled: boolean;

  /** Game revealed after intro text fades out; drives canvas + scene paused. */

  memoryVisible: boolean;

  /** Bumped on scene jump — remounts text/scene so overlays reset. */

  sceneJumpKey: number;

  /** Scene jump nav target — consumed by swapScene under the veil. */

  pendingJumpIndex: number | null;

};



type StackActions = {

  /** Scene invokes via onComplete — starts COMPLETING; stack drives later phases. */

  advance: () => void;

  /** Scene jump nav — show target scene immediately, no intro text. */

  skipTo: (index: number) => void;

  /** PhaseVeil after fade-in — scene swap under cover. */

  swapScene: () => void;

  /** Stack internals (overlay, ActiveScene). */

  setPhase: (phase: StackPhase) => void;

  /** ActiveScene after Suspense resolve — LOADING → PLAYING. */

  signalSceneReady: () => void;

  toggleSound: () => void;

  showMemory: () => void;

  hideMemory: () => void;

};



export type StackStore = StackState & StackActions;



export const useStackStore = create<StackStore>((set, get) => ({

  currentIndex: 0,

  phase: "PLAYING",

  soundEnabled: false,

  memoryVisible: false,

  sceneJumpKey: 0,

  pendingJumpIndex: null,



  advance: () => {

    const { currentIndex, phase } = get();

    if (phase !== "PLAYING" || currentIndex >= MEMORY_CONFIGS.length) return;

    set({ phase: "COMPLETING", memoryVisible: false });

  },



  skipTo: (index) => {

    if (index === HUB_INDEX) {

      set({
        currentIndex: HUB_INDEX,
        phase: "PLAYING",
        memoryVisible: false,
        pendingJumpIndex: null,
      });

      return;

    }



    if (index < 0 || index >= MEMORY_CONFIGS.length) return;

    const { currentIndex, phase } = get();

    if (
      index === currentIndex ||
      phase === "TRANSITIONING" ||
      phase === "LOADING" ||
      phase === "COMPLETING"
    ) {
      return;
    }

    set({ pendingJumpIndex: index, phase: "TRANSITIONING", memoryVisible: false });

  },



  swapScene: () => {

    const { currentIndex, phase, pendingJumpIndex, sceneJumpKey } = get();

    if (phase !== "TRANSITIONING") return;



    const jumped = pendingJumpIndex !== null;

    const nextIndex = pendingJumpIndex ?? currentIndex + 1;



    if (nextIndex >= MEMORY_CONFIGS.length) {

      set({
        currentIndex: HUB_INDEX,
        phase: "LOADING",
        memoryVisible: false,
        pendingJumpIndex: null,
        sceneJumpKey: jumped ? sceneJumpKey + 1 : sceneJumpKey,
      });

      return;

    }



    const nextConfig = MEMORY_CONFIGS[nextIndex];
    const revealOnJump = jumped && nextConfig?.text === null;

    set({
      currentIndex: nextIndex,
      phase: "LOADING",
      memoryVisible: revealOnJump,
      pendingJumpIndex: null,
      sceneJumpKey: jumped ? sceneJumpKey + 1 : sceneJumpKey,
    });

  },



  setPhase: (phase) => set({ phase }),



  signalSceneReady: () => {

    if (get().phase === "LOADING") {

      set({ phase: "PLAYING" });

    }

    const config = MEMORY_CONFIGS[get().currentIndex];

    if (config?.text === null && get().phase === "PLAYING" && !get().memoryVisible) {

      set({ memoryVisible: true });

    }

  },



  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),



  showMemory: () => set({ memoryVisible: true }),



  hideMemory: () => set({ memoryVisible: false }),

}));


