import { CLIPS, type ClipId } from "./characterClips";

export const ATTACK_CLIP_IDS = ["attack1", "attack2", "attack3"] as const;
export type AttackClipId = (typeof ATTACK_CLIP_IDS)[number];

export const COMBO_INPUT_BUFFER_S = 6 / 60;
export const COMBO_CHAIN_BUFFER_S = 8 / 60;
export const COMBO_END_COOLDOWN_S = 25 / 60;

export function isAttackClipId(clipId: ClipId): clipId is AttackClipId {
  return (ATTACK_CLIP_IDS as readonly string[]).includes(clipId);
}

export function nextAttackInCombo(clipId: AttackClipId): AttackClipId | null {
  if (clipId === "attack1") return "attack2";
  if (clipId === "attack2") return "attack3";
  return null;
}

export function comboCancelFromFrame(clipId: AttackClipId): number {
  if (clipId === "attack1") return 3;
  if (clipId === "attack2") return 4;
  return CLIPS[clipId].playFrames;
}

export function canBufferCombo(clipId: ClipId, frameIndex: number): boolean {
  if (!isAttackClipId(clipId)) return false;
  if (!nextAttackInCombo(clipId)) return false;
  return frameIndex >= comboCancelFromFrame(clipId);
}

export function isAttackClipPlaying(clipId: ClipId, clipTime: number): boolean {
  if (!isAttackClipId(clipId)) return false;
  const clip = CLIPS[clipId];
  const frameDuration = 1 / clip.fps;
  return Math.floor(clipTime / frameDuration) < clip.playFrames - 1;
}

type RefNum = { current: number };
type RefBool = { current: boolean };

export function queueAttackInput(bufferTimer: RefNum) {
  bufferTimer.current = Math.max(bufferTimer.current, COMBO_INPUT_BUFFER_S);
}

export function tickAttackInputBuffer(bufferTimer: RefNum, delta: number) {
  if (bufferTimer.current > 0) {
    bufferTimer.current = Math.max(0, bufferTimer.current - delta);
  }
}

export function tickComboEndCooldown(cooldown: RefNum, delta: number) {
  if (cooldown.current > 0) {
    cooldown.current = Math.max(0, cooldown.current - delta);
  }
}

export function attackInputQueued(bufferTimer: RefNum): boolean {
  return bufferTimer.current > 0;
}

function isInChainBufferZone(clip: {
  clipId: ClipId;
  frameIndex: number;
  clipTime: number;
}): boolean {
  if (!isAttackClipId(clip.clipId) || !nextAttackInCombo(clip.clipId)) {
    return false;
  }
  if (canBufferCombo(clip.clipId, clip.frameIndex)) return true;

  const def = CLIPS[clip.clipId];
  const endTime = ((def.playFrames - 1) / def.fps);
  const remaining = endTime - clip.clipTime;
  return remaining >= 0 && remaining <= COMBO_CHAIN_BUFFER_S;
}

export function applyBufferedComboLink(
  clip: { clipId: ClipId; frameIndex: number; clipTime: number },
  comboBuffered: RefBool,
  bufferTimer: RefNum,
) {
  if (!attackInputQueued(bufferTimer)) return;
  if (!isInChainBufferZone(clip)) return;
  comboBuffered.current = true;
  bufferTimer.current = 0;
}

type ClipState = { clipId: ClipId; frameIndex: number };

export function resolveAttackPress(
  attackQueued: boolean,
  clip: ClipState,
  comboBuffered: RefBool,
  comboEndCooldown: RefNum,
  attacking: RefBool,
  attackCooldown: RefNum,
): boolean {
  if (!attackQueued) return false;

  if (canBufferCombo(clip.clipId, clip.frameIndex)) {
    comboBuffered.current = true;
    return false;
  }

  if (
    attacking.current ||
    isAttackClipId(clip.clipId) ||
    comboEndCooldown.current > 0 ||
    attackCooldown.current > 0
  ) {
    return false;
  }

  return true;
}

export function startComboEndCooldown(comboEndCooldown: RefNum) {
  comboEndCooldown.current = COMBO_END_COOLDOWN_S;
}
