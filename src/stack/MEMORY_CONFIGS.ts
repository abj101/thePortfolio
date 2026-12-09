import { lazy, type LazyExoticComponent, type ComponentType } from "react";
import type { MemorySceneProps } from "./types";

export type MemoryConfig = {
  id: string;
  component: LazyExoticComponent<ComponentType<MemorySceneProps>>;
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
    id: "angryBirds",
    component: lazy(() => import("../scenes/AngryBirds")),
    text: "I was never bored on car rides.",
    textDelay: 800,
    textHold: 2400,
    sound: null,
  },
];

export const HUB_INDEX = MEMORY_CONFIGS.length;
