import type { Body } from "matter-js";

export type BlockDef = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type PigDef = { x: number; y: number; r?: number };

export type LevelDef = {
  blocks: BlockDef[];
  pigs: PigDef[];
};

export type GameState =
  | "AIMING"
  | "FLYING"
  | "SETTLING"
  | "HOPPING"
  | "SCORING"
  | "LEVEL_FADE"
  | "DONE";

export type RuntimeBlock = {
  def: BlockDef;
  body: Body;
  alive: boolean;
};

export type PigState = {
  alive: boolean;
  body: Body | null;
  radius: number;
};

export type BirdState = {
  body: Body | null;
};

export type TrailSlot = {
  x: number;
  y: number;
  life: number;
  fading: boolean;
};

export type ParticleSlot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  spin: number;
  rz: number;
  size: number;
  isTriangle: boolean;
  color: string;
};
