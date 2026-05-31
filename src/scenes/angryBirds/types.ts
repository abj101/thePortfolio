import type { Body } from "matter-js";

export type GameState =
  | "AIMING"
  | "FLYING"
  | "SETTLING"
  | "HOPPING"
  | "SCORING"
  | "DONE";

export type BlockDef = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type LevelDef = {
  blocks: BlockDef[];
  pig: { x: number; y: number };
};

export type RuntimeBlock = {
  def: BlockDef;
  body: Body;
  alive: boolean;
};

export type PigState = {
  alive: boolean;
  body: Body | null;
  deathX: number;
  deathY: number;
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
