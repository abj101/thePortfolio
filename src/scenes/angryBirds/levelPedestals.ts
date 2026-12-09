import { GROUND_TOP, PIG_RADIUS } from "./constants";
import type { BlockDef, LevelDef } from "./types";

const SURFACE_GAP = 0.05;
const onSurface = (surfaceY: number, h: number) =>
  surfaceY + h / 2 + SURFACE_GAP;

const PW = 0.28;
const PH_SHORT = 1.05;
const PLANK_W = 0.95;
const PLANK_H = 0.22;

const SHORT_X = [0.75, 2.55, 4.35] as const;

function pedestalBlocks(
  id: string,
  cx: number,
  groundY: number,
  pillarH: number,
): BlockDef[] {
  const pillarY = onSurface(groundY, pillarH);
  const plankTop = groundY + pillarH + SURFACE_GAP;
  const plankY = plankTop + PLANK_H / 2 + SURFACE_GAP;
  return [
    { id: `${id}-pillar`, x: cx, y: pillarY, w: PW, h: pillarH },
    { id: `${id}-plank`, x: cx, y: plankY, w: PLANK_W, h: PLANK_H },
  ];
}

function pigOnPedestal(cx: number, groundY: number, pillarH: number) {
  const plankTop = groundY + pillarH + SURFACE_GAP + PLANK_H + SURFACE_GAP;
  return { x: cx, y: plankTop + PIG_RADIUS + SURFACE_GAP };
}

export const PEDESTAL_LEVEL: LevelDef = {
  blocks: [
    ...pedestalBlocks("ped-1", SHORT_X[0], GROUND_TOP, PH_SHORT),
    ...pedestalBlocks("ped-2", SHORT_X[1], GROUND_TOP, PH_SHORT),
    ...pedestalBlocks("ped-3", SHORT_X[2], GROUND_TOP, PH_SHORT),
  ],
  pigs: [
    pigOnPedestal(SHORT_X[0], GROUND_TOP, PH_SHORT),
    pigOnPedestal(SHORT_X[1], GROUND_TOP, PH_SHORT),
    pigOnPedestal(SHORT_X[2], GROUND_TOP, PH_SHORT),
  ],
};
