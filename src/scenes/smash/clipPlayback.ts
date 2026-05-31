import { CLIPS, type ClipId } from "./characterClips";

export function advanceClip(
  clipId: ClipId,
  clipTime: number,
  delta: number,
  reducedMotion: boolean,
): { time: number; frameIndex: number; finished: boolean } {
  const clip = CLIPS[clipId];
  if (reducedMotion) {
    const clip = CLIPS[clipId];
    if (!clip.loop) {
      const last = clip.playFrames - 1;
      return {
        time: (last / clip.fps),
        frameIndex: last,
        finished: true,
      };
    }
    return { time: 0, frameIndex: 0, finished: false };
  }

  const frameDuration = 1 / clip.fps;
  const time = clipTime + delta;

  if (clip.loop) {
    const cycleDuration = clip.playFrames * frameDuration;
    const loopedTime = cycleDuration > 0 ? time % cycleDuration : 0;
    const frameIndex = Math.min(
      Math.floor(loopedTime / frameDuration),
      clip.playFrames - 1,
    );
    return { time: loopedTime, frameIndex, finished: false };
  }

  const frameIndex = Math.floor(time / frameDuration);

  if (frameIndex >= clip.playFrames - 1) {
    return {
      time: (clip.playFrames - 1) * frameDuration,
      frameIndex: clip.playFrames - 1,
      finished: true,
    };
  }

  return { time, frameIndex, finished: false };
}

export function isOneShotClipComplete(clipId: ClipId, clipTime: number): boolean {
  const clip = CLIPS[clipId];
  if (clip.loop) return false;
  const frameDuration = 1 / clip.fps;
  return Math.floor(clipTime / frameDuration) >= clip.playFrames - 1;
}
