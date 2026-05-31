// Sling.svg viewBox 0 0 93 288 (y down).
export const SLING_SVG_VIEW_W = 93;
export const SLING_SVG_VIEW_H = 288;

export const SLING_SVG_ANCHOR = { x: 46.5, y: 286.256 } as const;

export const SLING_SVG_FORK_Y = SLING_SVG_VIEW_H * 0.15;

export const SLING_FORK_OUTWARD = 1.5;

const SLING_SVG_LEFT_PRONG = [
  { x: 16, y: 0.756541 },
  { x: 32, y: 5.75655 },
  { x: 29.5, y: 25.2565 },
  { x: 33, y: 67.2565 },
  { x: 36.5, y: 109.257 },
] as const;

const SLING_SVG_RIGHT_PRONG = [
  { x: 91.5, y: 16.7566 },
  { x: 66.5, y: 16.7566 },
  { x: 64.5, y: 78.2565 },
  { x: 62.5, y: 129.757 },
] as const;

function prongXAtY(
  points: readonly { x: number; y: number }[],
  y: number,
): number {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const yLo = Math.min(a.y, b.y);
    const yHi = Math.max(a.y, b.y);
    if (y < yLo || y > yHi) continue;
    const t = (y - a.y) / (b.y - a.y);
    return a.x + (b.x - a.x) * t;
  }
  const last = points[points.length - 1];
  return last.x;
}

function forkRowAnchors(): { leftX: number; rightX: number } {
  const leftX = prongXAtY(SLING_SVG_LEFT_PRONG, SLING_SVG_FORK_Y);
  const rightX = prongXAtY(SLING_SVG_RIGHT_PRONG, SLING_SVG_FORK_Y);
  const center = (leftX + rightX) / 2;
  const half = ((rightX - leftX) / 2) * SLING_FORK_OUTWARD;
  return { leftX: center - half, rightX: center + half };
}

const SLING_SVG_FORK_ROW = forkRowAnchors();

export const SLING_SVG_FORK_LEFT = {
  x: SLING_SVG_FORK_ROW.leftX,
  y: SLING_SVG_FORK_Y,
} as const;

export const SLING_SVG_FORK_RIGHT = {
  x: SLING_SVG_FORK_ROW.rightX,
  y: SLING_SVG_FORK_Y,
} as const;

const SLING_SVG_POCKET_OFFSET_OLD = SLING_SVG_ANCHOR.y - 178;

// Pocket sits 2× the old y-178 offset up the silhouette.
export const SLING_SVG_POCKET = {
  x: 53.5,
  y: SLING_SVG_ANCHOR.y - 2 * SLING_SVG_POCKET_OFFSET_OLD,
} as const;

export const SLING_DRAW_HEIGHT = 2.55;

export const SLING_MESH_SCALE = SLING_DRAW_HEIGHT / SLING_SVG_VIEW_H;
export const SLING_MESH_WIDTH = SLING_SVG_VIEW_W * SLING_MESH_SCALE;

export function slingSvgToWorld(
  slingOriginX: number,
  platformTop: number,
  svgX: number,
  svgY: number,
): [number, number] {
  return [
    slingOriginX + (svgX - SLING_SVG_ANCHOR.x) * SLING_MESH_SCALE,
    platformTop + (SLING_SVG_ANCHOR.y - svgY) * SLING_MESH_SCALE,
  ];
}
