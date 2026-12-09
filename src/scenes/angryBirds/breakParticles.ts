import { colors } from "../../theme/colors";
import {
  BIRD_RADIUS,
  PARTICLE_BURST_COUNT,
  PARTICLE_GRAVITY,
  PARTICLE_LIFE,
  PARTICLE_POOL_SIZE,
  PIG_RADIUS,
} from "./constants";
import type { ParticleSlot } from "./types";

export function createParticlePool(): ParticleSlot[] {
  return Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    spin: 0,
    rz: 0,
    size: 0.1,
    isTriangle: false,
    color: colors.ink,
  }));
}

export function clearParticlePool(pool: ParticleSlot[]) {
  for (const slot of pool) slot.life = 0;
}

export function spawnBreakBurst(pool: ParticleSlot[], x: number, y: number) {
  for (let n = 0; n < PARTICLE_BURST_COUNT; n++) {
    const idx = pool.findIndex((s) => s.life <= 0);
    if (idx < 0) break;
    const slot = pool[idx];
    const angle = (Math.PI * 2 * n) / PARTICLE_BURST_COUNT + (Math.random() - 0.5) * 0.4;
    const speed = 1.8 + Math.random() * 2.2;
    slot.x = x + (Math.random() - 0.5) * 0.12;
    slot.y = y + (Math.random() - 0.5) * 0.12;
    slot.vx = Math.cos(angle) * speed;
    slot.vy = Math.sin(angle) * speed + 2.5 + Math.random() * 1.5;
    slot.life = PARTICLE_LIFE;
    slot.spin = (Math.random() - 0.5) * 8;
    slot.rz = Math.random() * Math.PI;
    slot.size = 0.08 + Math.random() * 0.1;
    slot.isTriangle = n % 2 === 1;
    slot.color = colors.ink;
  }
}

export function spawnPigKillBurst(pool: ParticleSlot[], x: number, y: number) {
  for (let n = 0; n < PARTICLE_BURST_COUNT; n++) {
    const idx = pool.findIndex((s) => s.life <= 0);
    if (idx < 0) break;
    const slot = pool[idx];
    const angle = (Math.PI * 2 * n) / PARTICLE_BURST_COUNT + (Math.random() - 0.5) * 0.5;
    const speed = 2 + Math.random() * 2.5;
    slot.x = x + (Math.random() - 0.5) * PIG_RADIUS * 0.6;
    slot.y = y + (Math.random() - 0.5) * PIG_RADIUS * 0.6;
    slot.vx = Math.cos(angle) * speed;
    slot.vy = Math.sin(angle) * speed + 2 + Math.random() * 1.5;
    slot.life = PARTICLE_LIFE;
    slot.spin = (Math.random() - 0.5) * 10;
    slot.rz = Math.random() * Math.PI;
    slot.size = 0.07 + Math.random() * 0.09;
    slot.isTriangle = n % 2 === 1;
    slot.color = colors.mist;
  }
}

export function spawnBirdDespawnBurst(pool: ParticleSlot[], x: number, y: number) {
  for (let n = 0; n < PARTICLE_BURST_COUNT; n++) {
    const idx = pool.findIndex((s) => s.life <= 0);
    if (idx < 0) break;
    const slot = pool[idx];
    const angle = (Math.PI * 2 * n) / PARTICLE_BURST_COUNT + (Math.random() - 0.5) * 0.5;
    const speed = 2.2 + Math.random() * 2.8;
    slot.x = x + (Math.random() - 0.5) * BIRD_RADIUS * 0.5;
    slot.y = y + (Math.random() - 0.5) * BIRD_RADIUS * 0.5;
    slot.vx = Math.cos(angle) * speed;
    slot.vy = Math.sin(angle) * speed + 1.5 + Math.random() * 2;
    slot.life = PARTICLE_LIFE;
    slot.spin = (Math.random() - 0.5) * 10;
    slot.rz = Math.random() * Math.PI;
    slot.size = 0.06 + Math.random() * 0.08;
    slot.isTriangle = false;
    slot.color = colors.mist;
  }
}

export function tickBreakParticles(pool: ParticleSlot[], delta: number) {
  for (const slot of pool) {
    if (slot.life <= 0) continue;
    slot.life -= delta;
    if (slot.life <= 0) continue;
    slot.vy += PARTICLE_GRAVITY * delta;
    slot.x += slot.vx * delta;
    slot.y += slot.vy * delta;
    slot.rz += slot.spin * delta;
  }
}

export function particleOpacity(slot: ParticleSlot): number {
  if (slot.life <= 0) return 0;
  return Math.min(1, slot.life / PARTICLE_LIFE);
}
