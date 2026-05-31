import {
  BIRD_RADIUS,
  LAUNCH_ORIGIN,
  SLING_DEFAULT_AIM,
  SLING_FORK_LEFT,
  SLING_FORK_RIGHT,
  Z,
} from "./constants";

export type BandSegment = [[number, number, number], [number, number, number]];

export type SlingBandSegments = {
  left: BandSegment;
  right: BandSegment;
};

const EPS = 1e-6;

const STRETCH_ATTACH_BLEND = 0.1;

const SLING_FORK_CENTER: [number, number] = [
  (SLING_FORK_LEFT[0] + SLING_FORK_RIGHT[0]) / 2,
  (SLING_FORK_LEFT[1] + SLING_FORK_RIGHT[1]) / 2,
];

function normalize2(x: number, y: number): [number, number] {
  const len = Math.hypot(x, y);
  if (len < EPS) return [0, 1];
  return [x / len, y / len];
}

function birdAttachUnit(
  birdX: number,
  birdY: number,
  pull: [number, number],
): [number, number] {
  const awayX = birdX - SLING_FORK_CENTER[0];
  const awayY = birdY - SLING_FORK_CENTER[1];
  const towardDist = Math.hypot(awayX, awayY);

  let pocketUx: number;
  let pocketUy: number;
  if (towardDist >= EPS) {
    pocketUx = -awayX / towardDist;
    pocketUy = -awayY / towardDist;
  } else {
    [pocketUx, pocketUy] = normalize2(
      -SLING_DEFAULT_AIM[0],
      -SLING_DEFAULT_AIM[1],
    );
  }

  const [dx, dy] = pull;
  const stretch = Math.hypot(dx, dy);
  let stretchUx: number;
  let stretchUy: number;
  if (stretch >= EPS) {
    stretchUx = dx / stretch;
    stretchUy = dy / stretch;
  } else {
    stretchUx = pocketUx;
    stretchUy = pocketUy;
  }

  const t = Math.min(1, stretch / STRETCH_ATTACH_BLEND);
  return normalize2(
    pocketUx * (1 - t) + stretchUx * t,
    pocketUy * (1 - t) + stretchUy * t,
  );
}

function birdSlingAttachPoint(
  birdX: number,
  birdY: number,
  pull: [number, number],
): { x: number; y: number } {
  const [ux, uy] = birdAttachUnit(birdX, birdY, pull);
  return {
    x: birdX + ux * BIRD_RADIUS,
    y: birdY + uy * BIRD_RADIUS,
  };
}

export function aimingBirdCenter(pull: [number, number]): [number, number] {
  const [dx, dy] = pull;
  return [LAUNCH_ORIGIN[0] + dx, LAUNCH_ORIGIN[1] + dy];
}

export function slingBandSegments(pull: [number, number]): SlingBandSegments {
  const [dx, dy] = pull;
  const birdX = LAUNCH_ORIGIN[0] + dx;
  const birdY = LAUNCH_ORIGIN[1] + dy;
  const attach = birdSlingAttachPoint(birdX, birdY, pull);

  return {
    left: [
      [SLING_FORK_LEFT[0], SLING_FORK_LEFT[1], Z.slingBandLeft],
      [attach.x, attach.y, Z.slingBandLeft],
    ],
    right: [
      [SLING_FORK_RIGHT[0], SLING_FORK_RIGHT[1], Z.slingBandRight],
      [attach.x, attach.y, Z.slingBandRight],
    ],
  };
}
