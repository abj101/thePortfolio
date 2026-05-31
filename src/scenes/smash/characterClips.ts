import attack1Url from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-Attack-1.png";
import attack2Url from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-Attack-2.png";
import attack3Url from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-Attack-3.png";
import fallUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-falling.png";
import hurtUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-hurt.png";
import idleUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-Idle-1.png";
import jumpUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-jump.png";
import runUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-run-weapon.png";
import walkUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-walk.png";
import wallJumpOffUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-wall-jump-off.png";
import wallStickOffUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-wall-stick-off-movement.png";
import wallStickUrl from "../../assets/Character/CharacterPack-Version1/Character-Weapon/Character-wall-Stick.png";

export const FRAME_W = 96;
export const FRAME_H = 64;
export const FRAME_ASPECT = FRAME_W / FRAME_H;
export const CLIP_FPS = 12;

export type ClipId =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "fall"
  | "attack1"
  | "attack2"
  | "attack3"
  | "hurt"
  | "wallStickEnter"
  | "wallStickHold"
  | "wallStickOff"
  | "wallJumpOff";

export type ClipDef = {
  src: string;
  sheetFrames: number;
  startFrame: number;
  playFrames: number;
  fps: number;
  loop: boolean;
};

export const CLIPS: Record<ClipId, ClipDef> = {
  idle: { src: idleUrl, sheetFrames: 8, startFrame: 0, playFrames: 8, fps: CLIP_FPS, loop: true },
  walk: { src: walkUrl, sheetFrames: 10, startFrame: 0, playFrames: 10, fps: CLIP_FPS, loop: true },
  run: { src: runUrl, sheetFrames: 8, startFrame: 0, playFrames: 8, fps: CLIP_FPS, loop: true },
  jump: { src: jumpUrl, sheetFrames: 6, startFrame: 0, playFrames: 6, fps: CLIP_FPS, loop: false },
  fall: { src: fallUrl, sheetFrames: 4, startFrame: 0, playFrames: 4, fps: CLIP_FPS, loop: true },
  attack1: { src: attack1Url, sheetFrames: 7, startFrame: 0, playFrames: 7, fps: CLIP_FPS, loop: false },
  attack2: { src: attack2Url, sheetFrames: 8, startFrame: 0, playFrames: 8, fps: CLIP_FPS, loop: false },
  attack3: { src: attack3Url, sheetFrames: 9, startFrame: 0, playFrames: 9, fps: CLIP_FPS, loop: false },
  hurt: { src: hurtUrl, sheetFrames: 3, startFrame: 0, playFrames: 3, fps: CLIP_FPS, loop: false },
  wallStickEnter: {
    src: wallStickUrl,
    sheetFrames: 6,
    startFrame: 0,
    playFrames: 3,
    fps: CLIP_FPS,
    loop: false,
  },
  wallStickHold: {
    src: wallStickUrl,
    sheetFrames: 6,
    startFrame: 3,
    playFrames: 3,
    fps: CLIP_FPS,
    loop: true,
  },
  wallStickOff: {
    src: wallStickOffUrl,
    sheetFrames: 5,
    startFrame: 0,
    playFrames: 5,
    fps: CLIP_FPS,
    loop: false,
  },
  wallJumpOff: {
    src: wallJumpOffUrl,
    sheetFrames: 5,
    startFrame: 0,
    playFrames: 5,
    fps: CLIP_FPS,
    loop: false,
  },
};

export const WALL_STICK_HANG_CLIP_ID = "wallStickHold" as const satisfies ClipId;
export const WALL_STICK_HANG_FRAME =
  CLIPS[WALL_STICK_HANG_CLIP_ID].playFrames - 1;

const uniqueUrls = [...new Set(Object.values(CLIPS).map((c) => c.src))];

export const ALL_CLIP_URLS = uniqueUrls;

export function sheetFrameIndex(clipId: ClipId, localFrame: number): number {
  const clip = CLIPS[clipId];
  return clip.startFrame + localFrame;
}

export function textureOffsetX(clipId: ClipId, localFrame: number): number {
  const clip = CLIPS[clipId];
  const index = clip.startFrame + Math.min(localFrame, clip.playFrames - 1);
  return index / clip.sheetFrames;
}
