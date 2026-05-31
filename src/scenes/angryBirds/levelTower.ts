import { GROUND_TOP, PIG_RADIUS } from "./constants";
import type { LevelDef } from "./types";

export const SURFACE_GAP = 0.05;
const onSurface = (surfaceY: number, h: number) =>
  surfaceY + h / 2 + SURFACE_GAP;

const PW = 0.34;
const PH_TALL = 1.7;
const PH_SHORT = 1.2;
const BW_WIDE = 2.65;
const BW_NARROW = 1.85;
const BH = 0.28;
const SMALL = 0.34;
const CX = 3.8;

const baseBeamTop = GROUND_TOP + PH_TALL + BH;
const midBeamTop = baseBeamTop + PH_SHORT + BH;
const platformCenterY = onSurface(baseBeamTop, SMALL);
const pigY = platformCenterY + SMALL / 2 + PIG_RADIUS + SURFACE_GAP;

export const TOWER_LEVEL: LevelDef = {
  blocks: [
    { id: "flank-l", x: 2.2, y: onSurface(GROUND_TOP, 0.85), w: PW, h: 0.85 },
    { id: "flank-r", x: 5.4, y: onSurface(GROUND_TOP, 0.85), w: PW, h: 0.85 },
    { id: "base-pl", x: CX - 0.95, y: onSurface(GROUND_TOP, PH_TALL), w: PW, h: PH_TALL },
    { id: "base-pr", x: CX + 0.95, y: onSurface(GROUND_TOP, PH_TALL), w: PW, h: PH_TALL },
    {
      id: "base-beam",
      x: CX,
      y: GROUND_TOP + PH_TALL + SURFACE_GAP + BH / 2,
      w: BW_WIDE,
      h: BH,
    },
    { id: "mid-pl", x: CX - 0.65, y: onSurface(baseBeamTop, PH_SHORT), w: PW, h: PH_SHORT },
    { id: "mid-pr", x: CX + 0.65, y: onSurface(baseBeamTop, PH_SHORT), w: PW, h: PH_SHORT },
    { id: "mid-beam", x: CX, y: onSurface(baseBeamTop + PH_SHORT, BH), w: BW_NARROW, h: BH },
    { id: "platform", x: CX, y: platformCenterY, w: SMALL, h: SMALL },
    { id: "cap", x: CX, y: onSurface(midBeamTop, SMALL), w: SMALL, h: SMALL },
  ],
  pig: { x: CX, y: pigY },
};
