import type { ClipId } from "./characterClips";
import { SPRITE_FEET_Y, SPRITE_H, SPRITE_W } from "./constants";
import type { Vec2 } from "./types";

export type NormBounds = readonly [number, number, number, number];

export type FighterSpritePose = {
  clipId: ClipId;
  frameIndex: number;
  facing: number;
};

const IDLE: NormBounds[] = [
  [0.323, 0.344, 0.583, 1.0],
  [0.323, 0.359, 0.583, 1.0],
  [0.323, 0.375, 0.583, 1.0],
  [0.323, 0.375, 0.583, 1.0],
  [0.323, 0.359, 0.583, 1.0],
  [0.323, 0.344, 0.583, 1.0],
  [0.323, 0.344, 0.583, 1.0],
  [0.323, 0.344, 0.583, 1.0],
];

const WALK: NormBounds[] = [
  [0.323, 0.344, 0.583, 1.0],
  [0.323, 0.328, 0.573, 1.0],
  [0.323, 0.328, 0.583, 1.0],
  [0.323, 0.344, 0.583, 1.0],
  [0.323, 0.359, 0.594, 1.0],
  [0.323, 0.344, 0.604, 1.0],
  [0.323, 0.328, 0.604, 1.0],
  [0.323, 0.328, 0.594, 1.0],
  [0.323, 0.344, 0.583, 1.0],
  [0.323, 0.359, 0.583, 1.0],
];

const RUN: NormBounds[] = [
  [0.229, 0.328, 0.604, 1.0],
  [0.229, 0.297, 0.646, 0.938],
  [0.229, 0.344, 0.625, 1.0],
  [0.229, 0.375, 0.667, 1.0],
  [0.229, 0.328, 0.667, 1.0],
  [0.229, 0.297, 0.667, 0.938],
  [0.229, 0.344, 0.635, 1.0],
  [0.229, 0.375, 0.604, 1.0],
];

const JUMP: NormBounds[] = [
  [0.427, 0.438, 0.594, 1.0],
  [0.344, 0.25, 0.615, 1.0],
  [0.271, 0.344, 0.667, 1.0],
  [0.167, 0.375, 0.677, 1.0],
  [0.156, 0.375, 0.677, 1.0],
  [0.229, 0.25, 0.646, 1.0],
];

const FALL: NormBounds[] = [
  [0.312, 0.078, 0.594, 1.0],
  [0.323, 0.078, 0.594, 1.0],
  [0.333, 0.078, 0.594, 1.0],
  [0.323, 0.078, 0.594, 1.0],
];

const ATTACK1: NormBounds[] = [
  [0.24, 0.438, 0.594, 1.0],
  [0.354, 0.438, 0.615, 1.0],
  [0.323, 0.438, 0.615, 1.0],
  [0.312, 0.438, 0.948, 1.0],
  [0.396, 0.422, 0.99, 1.0],
  [0.396, 0.422, 0.938, 1.0],
  [0.354, 0.422, 0.594, 1.0],
];

const ATTACK2: NormBounds[] = [
  [0.24, 0.438, 0.594, 1.0],
  [0.292, 0.375, 0.594, 1.0],
  [0.271, 0.359, 0.594, 1.0],
  [0.344, 0.172, 0.813, 1.0],
  [0.375, 0.438, 0.792, 1.0],
  [0.375, 0.453, 0.771, 1.0],
  [0.375, 0.438, 0.594, 1.0],
  [0.323, 0.438, 0.594, 1.0],
];

const ATTACK3: NormBounds[] = [
  [0.24, 0.438, 0.594, 1.0],
  [0.146, 0.438, 0.604, 1.0],
  [0.188, 0.422, 0.604, 1.0],
  [0.25, 0.391, 0.979, 1.0],
  [0.396, 0.297, 0.906, 1.0],
  [0.396, 0.281, 0.854, 1.0],
  [0.396, 0.422, 0.802, 1.0],
  [0.385, 0.438, 0.594, 1.0],
  [0.323, 0.438, 0.594, 1.0],
];

const HURT: NormBounds[] = [
  [0.375, 0.359, 0.562, 1.0],
  [0.354, 0.359, 0.552, 1.0],
  [0.365, 0.344, 0.573, 1.0],
];

const WALL_STICK: NormBounds[] = [
  [0.312, 0.156, 0.604, 0.812],
  [0.323, 0.062, 0.604, 0.781],
  [0.375, 0.156, 0.625, 0.812],
  [0.396, 0.234, 0.594, 0.969],
  [0.438, 0.266, 0.594, 1.0],
  [0.406, 0.266, 0.594, 1.0],
];

const WALL_STICK_OFF: NormBounds[] = [
  [0.375, 0.297, 0.594, 1.0],
  [0.26, 0.156, 0.542, 0.781],
  [0.177, 0.062, 0.427, 0.703],
  [0.083, 0.125, 0.417, 0.781],
  [0.0, 0.094, 0.417, 0.844],
];

const WALL_JUMP_OFF: NormBounds[] = [
  [0.375, 0.297, 0.594, 1.0],
  [0.365, 0.156, 0.646, 0.797],
  [0.354, 0.062, 0.604, 0.703],
  [0.333, 0.125, 0.667, 0.781],
  [0.344, 0.094, 0.76, 0.844],
];

const CLIP_BOUNDS: Record<ClipId, NormBounds[]> = {
  idle: IDLE,
  walk: WALK,
  run: RUN,
  jump: JUMP,
  fall: FALL,
  attack1: ATTACK1,
  attack2: ATTACK2,
  attack3: ATTACK3,
  hurt: HURT,
  wallStickEnter: WALL_STICK,
  wallStickHold: WALL_STICK,
  wallStickOff: WALL_STICK_OFF,
  wallJumpOff: WALL_JUMP_OFF,
};

export function normBoundsForClip(clipId: ClipId, frameIndex: number): NormBounds {
  const table = CLIP_BOUNDS[clipId];
  const i = Math.max(0, Math.min(frameIndex, table.length - 1));
  return table[i]!;
}

export type SpriteExtents = {
  xLeft: number;
  xRight: number;
  yTop: number;
  yBottom: number;
};

export function spriteExtentsInTextureSpace(
  pos: Vec2,
  bounds: NormBounds,
): SpriteExtents {
  const [nl, nb, nr, nt] = bounds;
  const cx = pos[0];
  const cy = pos[1] + SPRITE_FEET_Y;
  const halfW = SPRITE_W / 2;
  const halfH = SPRITE_H / 2;

  return {
    xLeft: cx - halfW + nl * SPRITE_W,
    xRight: cx - halfW + nr * SPRITE_W,
    yBottom: cy - halfH + nb * SPRITE_H,
    yTop: cy - halfH + nt * SPRITE_H,
  };
}

export function mirrorExtentsX(cx: number, ext: SpriteExtents): SpriteExtents {
  return {
    xLeft: 2 * cx - ext.xRight,
    xRight: 2 * cx - ext.xLeft,
    yTop: ext.yTop,
    yBottom: ext.yBottom,
  };
}

export function mirrorSpanX(
  cx: number,
  left: number,
  right: number,
): { xLeft: number; xRight: number } {
  return {
    xLeft: 2 * cx - right,
    xRight: 2 * cx - left,
  };
}

export function spriteExtentsAt(
  pos: Vec2,
  facing: number,
  bounds: NormBounds,
): SpriteExtents {
  const ext = spriteExtentsInTextureSpace(pos, bounds);
  return facing < 0 ? mirrorExtentsX(pos[0], ext) : ext;
}

export function spriteExtentsForPose(pos: Vec2, pose: FighterSpritePose) {
  const bounds = normBoundsForClip(pose.clipId, pose.frameIndex);
  return spriteExtentsAt(pos, pose.facing, bounds);
}
