import type { BufferAttribute, BufferGeometry } from "three";
import { BIRD_RADIUS, MAX_DRAG } from "./constants";
import type { BandSegment } from "./slingBandGeometry";

const EPS = 1e-6;

export const SLING_BAND_FORK_WIDTH = 0.24;
export const SLING_BAND_BIRD_MIN_WIDTH = 0.06;

export function bandStretchFactor(pull: [number, number]): number {
  const stretch = Math.hypot(pull[0], pull[1]);
  return Math.min(1, stretch / MAX_DRAG);
}

export function birdEndBandWidth(stretchT: number): number {
  return (
    SLING_BAND_FORK_WIDTH +
    (SLING_BAND_BIRD_MIN_WIDTH - SLING_BAND_FORK_WIDTH) * stretchT
  );
}

// Clamp bird-end band width so corners stay inside the bird circle.
function birdEndHalfWidths(
  attachX: number,
  attachY: number,
  perpX: number,
  perpY: number,
  birdX: number,
  birdY: number,
  radius: number,
  desiredHalf: number,
): { plus: number; minus: number } {
  const ux = attachX - birdX;
  const uy = attachY - birdY;
  const rim = Math.hypot(ux, uy);
  const uDotP =
    rim > EPS ? (ux * perpX + uy * perpY) / rim : 0;

  const alongPlus = uDotP < 0 ? -2 * radius * uDotP : 0;
  const alongMinus = uDotP > 0 ? 2 * radius * uDotP : 0;

  return {
    plus: Math.min(desiredHalf, alongPlus),
    minus: Math.min(desiredHalf, alongMinus),
  };
}

export function updateBandRibbonGeometry(
  geometry: BufferGeometry,
  segment: BandSegment,
  forkWidth: number,
  birdWidth: number,
  birdCenter: [number, number],
  birdRadius: number = BIRD_RADIUS,
) {
  const a = segment[0];
  const b = segment[1];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const px = len > EPS ? -dy / len : 0;
  const py = len > EPS ? dx / len : 1;
  const z = a[2];

  const hw0 = forkWidth * 0.5;
  const { plus: hwPlus, minus: hwMinus } = birdEndHalfWidths(
    b[0],
    b[1],
    px,
    py,
    birdCenter[0],
    birdCenter[1],
    birdRadius,
    birdWidth * 0.5,
  );

  const pos = geometry.getAttribute("position") as BufferAttribute;
  pos.setXYZ(0, a[0] - px * hw0, a[1] - py * hw0, z);
  pos.setXYZ(1, a[0] + px * hw0, a[1] + py * hw0, z);
  pos.setXYZ(2, b[0] + px * hwPlus, b[1] + py * hwPlus, z);
  pos.setXYZ(3, b[0] - px * hwMinus, b[1] - py * hwMinus, z);
  pos.needsUpdate = true;
  geometry.computeBoundingSphere();
}
