import { lazy, type LazyExoticComponent, type ComponentType } from "react";
import type { MemorySceneProps } from "./types";

export type MemoryConfig = {
  id: string;
  component: LazyExoticComponent<ComponentType<MemorySceneProps>>;
  /** Dev stub label in HTML overlay — omit for real scenes. */
  stubLabel?: string;
  /** null — scene owns intro; stack skips TextMoment and reveals canvas on ready */
  text: string | null;
  textDelay: number;
  textHold: number;
  sound: string | null;
};

export const MEMORY_CONFIGS: MemoryConfig[] = [
  {
    id: "snake",
    component: lazy(() => import("../scenes/Snake")),
    text: "It started with my grandpa's Nokia.",
    textDelay: 1400,
    textHold: 4000,
    sound: null,
  },
  {
    id: "pokemon",
    component: lazy(() => import("../scenes/Pokemon")),
    text: "I never had a DS, so I made one from paper.",
    textDelay: 400,
    textHold: 2200,
    sound: null,
  },
  {
    id: "memory-3",
    component: lazy(() => import("../scenes/smash")),
    text: null,
    textDelay: 0,
    textHold: 0,
    sound: null,
  },
  {
    id: "angryBirds",
    component: lazy(() => import("../scenes/AngryBirds")),
    text: "I was never bored on car rides.",
    textDelay: 800,
    textHold: 2400,
    sound: null,
  },
  {
    id: "memory-5",
    component: lazy(() => import("../scenes/MemoryStubScene")),
    stubLabel: "Memory 5 — stub",
    text: "Memory five — coming soon.",
    textDelay: 1400,
    textHold: 4000,
    sound: null,
  },
  {
    id: "memory-6",
    component: lazy(() => import("../scenes/MemoryStubScene")),
    stubLabel: "Memory 6 — stub",
    text: "Memory six — coming soon.",
    textDelay: 1400,
    textHold: 4000,
    sound: null,
  },
  {
    id: "memory-7",
    component: lazy(() => import("../scenes/MemoryStubScene")),
    stubLabel: "Memory 7 — stub",
    text: "Memory seven — coming soon.",
    textDelay: 1400,
    textHold: 4000,
    sound: null,
  },
];

export const HUB_INDEX = MEMORY_CONFIGS.length;
