import Matter, { type Body, type Engine, type World } from "matter-js";
import { BLOCK_BREAK_SPEED } from "./constants";
import {
  applyBlockHit,
  findPigByBody,
  killPig,
  type PhysicsWorld,
} from "./physicsWorld";

const { Query, Composite } = Matter;

export type VelocitySnapshot = Map<number, { x: number; y: number }>;

export function snapshotVelocities(world: World): VelocitySnapshot {
  const snap: VelocitySnapshot = new Map();
  for (const body of Composite.allBodies(world)) {
    snap.set(body.id, { x: body.velocity.x, y: body.velocity.y });
  }
  return snap;
}

function isBlock(label: string): boolean {
  return label.startsWith("block:");
}

function isStaticSurface(body: Body, label: string): boolean {
  return (
    body.isStatic ||
    label === "ground" ||
    label === "platform" ||
    label.startsWith("wall-")
  );
}

// Ignore platform/walls — spawn overlap would kill the trail early.
function stopsBirdTrail(label: string): boolean {
  return label === "pig" || isBlock(label) || label === "ground";
}

function pairHas(labelA: string, labelB: string, a: string, b: string): boolean {
  return (labelA === a && labelB === b) || (labelA === b && labelB === a);
}

function pairKey(bodyA: Body, bodyB: Body): string {
  const a = bodyA.id;
  const b = bodyB.id;
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

function speedFromSnap(body: Body, snap: VelocitySnapshot): number {
  const v = snap.get(body.id);
  if (!v) return Math.hypot(body.velocity.x, body.velocity.y);
  return Math.hypot(v.x, v.y);
}

function relativeSpeedFromSnap(
  bodyA: Body,
  bodyB: Body,
  snap: VelocitySnapshot,
): number {
  const va = snap.get(bodyA.id) ?? bodyA.velocity;
  const vb = snap.get(bodyB.id) ?? bodyB.velocity;
  return Math.hypot(va.x - vb.x, va.y - vb.y);
}

function blockImpact(
  blockBody: Body,
  otherBody: Body,
  otherLabel: string,
  snap: VelocitySnapshot,
): number {
  if (isStaticSurface(otherBody, otherLabel)) {
    return speedFromSnap(blockBody, snap);
  }
  return Math.max(
    relativeSpeedFromSnap(blockBody, otherBody, snap),
    speedFromSnap(blockBody, snap),
    speedFromSnap(otherBody, snap),
  );
}

function findBlock(pw: PhysicsWorld, body: Body) {
  return pw.blocks.find((b) => b.alive && b.body === body);
}

function tryBlockHit(
  pw: PhysicsWorld,
  blockBody: Body,
  otherBody: Body,
  otherLabel: string,
  snap: VelocitySnapshot,
): boolean {
  const block = findBlock(pw, blockBody);
  if (!block) return false;

  const impact = blockImpact(blockBody, otherBody, otherLabel, snap);
  if (impact < BLOCK_BREAK_SPEED) return false;

  applyBlockHit(pw, block, impact);
  return true;
}

function handleBodyPair(
  pw: PhysicsWorld,
  bodyA: Body,
  bodyB: Body,
  snap: VelocitySnapshot,
): boolean {
  const labelA = bodyA.label ?? "";
  const labelB = bodyB.label ?? "";

  if (pairHas(labelA, labelB, "bird", "pig")) {
    const pigBody = labelA === "pig" ? bodyA : bodyB;
    const pig = findPigByBody(pw, pigBody);
    if (pig) {
      killPig(pw, pig);
      return true;
    }
  }

  let hit = false;
  if (isBlock(labelA)) {
    hit = tryBlockHit(pw, bodyA, bodyB, labelB, snap) || hit;
  }
  if (isBlock(labelB)) {
    hit = tryBlockHit(pw, bodyB, bodyA, labelA, snap) || hit;
  }
  return hit;
}

// Pre-step velocities — post-solver speeds under-report impacts.
export function processImpacts(pw: PhysicsWorld, snap: VelocitySnapshot) {
  const activeKeys = new Set<string>();

  for (const pair of pw.engine.pairs.list) {
    if (!pair.isActive) continue;

    const bodyA = pair.collision.parentA;
    const bodyB = pair.collision.parentB;
    const key = pairKey(bodyA, bodyB);
    activeKeys.add(key);

    if (pw.contactHandled.has(key)) continue;

    if (handleBodyPair(pw, bodyA, bodyB, snap)) {
      pw.contactHandled.add(key);
    }
  }

  const bird = pw.bird.body;
  if (bird) {
    for (const pig of pw.pigs) {
      if (!pig.alive || !pig.body) continue;
      if (Query.collides(bird, [pig.body]).length === 0) continue;
      const key = pairKey(bird, pig.body);
      activeKeys.add(key);
      if (!pw.contactHandled.has(key)) {
        killPig(pw, pig);
        pw.contactHandled.add(key);
      }
    }
  }

  if (bird) {
    for (const block of pw.blocks) {
      if (!block.alive) continue;
      if (Query.collides(bird, [block.body]).length === 0) continue;

      const key = pairKey(bird, block.body);
      activeKeys.add(key);
      if (pw.contactHandled.has(key)) continue;

      const impact = blockImpact(block.body, bird, "bird", snap);
      if (impact >= BLOCK_BREAK_SPEED) {
        applyBlockHit(pw, block, impact);
        pw.contactHandled.add(key);
      }
    }
  }

  for (const key of pw.contactHandled) {
    if (!activeKeys.has(key)) {
      pw.contactHandled.delete(key);
    }
  }

  markBirdTrailContact(pw);
}

function markBirdTrailContact(pw: PhysicsWorld) {
  if (pw.birdTrailStopped) return;
  const bird = pw.bird.body;
  if (!bird) return;

  for (const pair of pw.engine.pairs.list) {
    if (!pair.isActive) continue;
    const other = pair.bodyA === bird ? pair.bodyB : pair.bodyB === bird ? pair.bodyA : null;
    if (!other) continue;
    if (stopsBirdTrail(other.label ?? "")) {
      pw.birdTrailStopped = true;
      return;
    }
  }

  for (const pig of pw.pigs) {
    if (!pig.alive || !pig.body) continue;
    if (Query.collides(bird, [pig.body]).length > 0) {
      pw.birdTrailStopped = true;
      return;
    }
  }

  for (const block of pw.blocks) {
    if (!block.alive) continue;
    if (Query.collides(bird, [block.body]).length > 0) {
      pw.birdTrailStopped = true;
      return;
    }
  }
}

export function registerCollisions(_engine: Engine, _pw: PhysicsWorld) {
  /* Impacts handled in stepPhysics via processImpacts (pre-step velocity snapshot). */
}
