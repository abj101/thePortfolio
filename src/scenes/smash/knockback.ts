import {
  BLAST_BOTTOM,
  BLAST_DEEP_MARGIN,
  BLAST_HALF_X,
  BLAST_TOP,
  FIGHTER_WEIGHT,
  HIT_BKB,
  HIT_DAMAGE,
  HIT_KBG,
  HURT_CENTER_Y_OFFSET,
  HURT_H,
  HURT_W,
  KB_TO_SPEED,
  LAUNCH_ANGLE,
  MIN_KO_LAUNCH_SPEED,
} from "./constants";
import type { Vec2 } from "./types";

export function isKo(pos: Vec2, vel: Vec2): boolean {
  const hw = HURT_W / 2;
  const hh = HURT_H / 2;
  const hurtCy = pos[1] + HURT_CENTER_Y_OFFSET;
  const speed = Math.hypot(vel[0], vel[1]);

  const pastRight = pos[0] - hw > BLAST_HALF_X;
  const pastLeft = pos[0] + hw < -BLAST_HALF_X;
  const pastBottom = hurtCy - hh < BLAST_BOTTOM;
  const pastTop = hurtCy + hh > BLAST_TOP;

  if (!pastRight && !pastLeft && !pastBottom && !pastTop) return false;

  const deepRight = pos[0] - hw > BLAST_HALF_X + BLAST_DEEP_MARGIN;
  const deepLeft = pos[0] + hw < -BLAST_HALF_X - BLAST_DEEP_MARGIN;
  const deepBottom = hurtCy - hh < BLAST_BOTTOM - BLAST_DEEP_MARGIN;
  const deepTop = hurtCy + hh > BLAST_TOP + BLAST_DEEP_MARGIN;
  if (deepRight || deepLeft || deepBottom || deepTop) return true;

  return speed >= MIN_KO_LAUNCH_SPEED;
}

// Melee/Brawl formula — https://www.ssbwiki.com/Knockback
export function calcKnockback(percentBeforeHit: number): number {
  const v = percentBeforeHit;
  const d = HIT_DAMAGE;
  const w = FIGHTER_WEIGHT;
  const g = HIT_KBG;
  const b = HIT_BKB;

  const inner = (v + d) * 0.05 + (v + d) * d * 0.13;
  const scaled = inner * (200 / (w + 100)) * 1.4;
  return scaled * (g / 100) + b;
}

export function applyKnockback(
  vel: Vec2,
  facing: number,
  percentBeforeHit: number,
): number {
  const kb = calcKnockback(percentBeforeHit);
  const speed = kb * KB_TO_SPEED;
  const dir = facing < 0 ? -1 : 1;
  vel[0] = dir * speed * Math.cos(LAUNCH_ANGLE);
  vel[1] = speed * Math.sin(LAUNCH_ANGLE);
  return kb;
}
