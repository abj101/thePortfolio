import Matter, { type Engine, type World } from "matter-js";
import { spawnBreakBurst } from "./breakParticles";
import {
  processImpacts,
  registerCollisions,
  snapshotVelocities,
} from "./collisions";
import {
  BIRD_DENSITY,
  BIRD_FRICTION,
  BIRD_FRICTION_AIR,
  BIRD_RADIUS,
  BIRD_RESTITUTION,
  BLOCK_DENSITY,
  BLOCK_FRICTION,
  BLOCK_RESTITUTION_MATTER,
  GROUND_PHYSICS_H,
  GROUND_TOP,
  LAUNCH_ORIGIN,
  MATTER_GRAVITY_Y,
  MATTER_LAUNCH_SCALE,
  MAX_FLIGHT_S,
  MIN_FLIGHT_BEFORE_SETTLE_S,
  REST_MOVE_PER_S,
  REST_VERTICAL_SPEED,
  SETTLE_REST_DURATION_S,
  PHYSICS_MAX_CATCHUP_STEPS,
  PHYSICS_MAX_FRAME_DELTA,
  PHYSICS_STEP_MS,
  PHYSICS_TIME_SCALE,
  PIG_DEFEAT_Y,
  PIG_DENSITY,
  PIG_FRICTION,
  PIG_RADIUS,
  PIG_RESTITUTION,
  PLATFORM_H,
  PLATFORM_W,
  PLATFORM_X,
  PLATFORM_Y,
  PLAYFIELD_HALF_H,
  PLAYFIELD_HALF_W,
  REST_SPEED,
  BLOCK_BREAK_SPEED,
  SURFACE_FRICTION,
  SURFACE_RESTITUTION,
  TOWER_SETTLE_STEPS,
  WORLD_W,
} from "./constants";
import { bodyPos, toMatterVelocity, toMatterY } from "./coords";
import { TOWER_LEVEL } from "./levelTower";
import type { BirdState, LevelDef, ParticleSlot, PigState, RuntimeBlock } from "./types";

const { Engine: MEngine, World: MWorld, Bodies, Composite } = Matter;

export type PhysicsWorld = {
  engine: Engine;
  world: World;
  blocks: RuntimeBlock[];
  pig: PigState;
  bird: BirdState;
  particlePool: ParticleSlot[];
  accumulatorMs: number;
  flightTimeS: number;
  settleRestTimeS: number;
  lastBirdSample: { x: number; y: number } | null;
  contactHandled: Set<string>;
  birdTrailStopped: boolean;
};

const MATTER_STEP_MS = PHYSICS_STEP_MS * PHYSICS_TIME_SCALE;

function staticSurfaceOptions(label: string) {
  return {
    isStatic: true,
    label,
    friction: SURFACE_FRICTION,
    frictionStatic: SURFACE_FRICTION,
    restitution: SURFACE_RESTITUTION,
  };
}

function stepEngine(engine: Engine, steps = 1) {
  for (let s = 0; s < steps; s++) {
    MEngine.update(engine, MATTER_STEP_MS);
  }
}

function settleTower(engine: Engine) {
  stepEngine(engine, TOWER_SETTLE_STEPS);
}

function addPlayfieldBounds(world: World) {
  const wallT = 0.5;
  const wallH = PLAYFIELD_HALF_H * 2 + 2;
  const wallW = PLAYFIELD_HALF_W * 2 + 2;

  Composite.add(world, [
    Bodies.rectangle(
      -PLAYFIELD_HALF_W - wallT / 2,
      0,
      wallT,
      wallH,
      staticSurfaceOptions("wall-left"),
    ),
    Bodies.rectangle(
      PLAYFIELD_HALF_W + wallT / 2,
      0,
      wallT,
      wallH,
      staticSurfaceOptions("wall-right"),
    ),
    Bodies.rectangle(
      0,
      toMatterY(PLAYFIELD_HALF_H + wallT / 2),
      wallW,
      wallT,
      staticSurfaceOptions("wall-top"),
    ),
  ]);
}

export function createPhysicsWorld(
  particlePool: ParticleSlot[],
  level: LevelDef = TOWER_LEVEL,
): PhysicsWorld {
  const engine = MEngine.create({
    gravity: { x: 0, y: MATTER_GRAVITY_Y },
    enableSleeping: false,
    velocityIterations: 8,
    positionIterations: 10,
  });
  const world = engine.world;

  const groundCenterY = GROUND_TOP - GROUND_PHYSICS_H / 2;
  Composite.add(
    world,
    Bodies.rectangle(
      0,
      toMatterY(groundCenterY),
      WORLD_W,
      GROUND_PHYSICS_H,
      staticSurfaceOptions("ground"),
    ),
  );

  Composite.add(
    world,
    Bodies.rectangle(
      PLATFORM_X,
      toMatterY(PLATFORM_Y),
      PLATFORM_W,
      PLATFORM_H,
      staticSurfaceOptions("platform"),
    ),
  );

  addPlayfieldBounds(world);

  const blocks: RuntimeBlock[] = level.blocks.map((def) => {
    const body = Bodies.rectangle(def.x, toMatterY(def.y), def.w, def.h, {
      density: BLOCK_DENSITY,
      friction: BLOCK_FRICTION,
      restitution: BLOCK_RESTITUTION_MATTER,
      label: `block:${def.id}`,
    });
    Composite.add(world, body);
    return { def, body, alive: true };
  });

  const pigBody = Bodies.circle(level.pig.x, toMatterY(level.pig.y), PIG_RADIUS, {
    density: PIG_DENSITY,
    friction: PIG_FRICTION,
    restitution: PIG_RESTITUTION,
    label: "pig",
  });
  Composite.add(world, pigBody);

  const pig: PigState = {
    alive: true,
    body: pigBody,
    deathX: level.pig.x,
    deathY: level.pig.y,
  };

  const pw: PhysicsWorld = {
    engine,
    world,
    blocks,
    pig,
    bird: { body: null },
    particlePool,
    accumulatorMs: 0,
    flightTimeS: 0,
    settleRestTimeS: 0,
    lastBirdSample: null,
    contactHandled: new Set(),
    birdTrailStopped: false,
  };

  settleTower(engine);
  registerCollisions(engine, pw);

  return pw;
}

export function destroyPhysicsWorld(pw: PhysicsWorld) {
  MWorld.clear(pw.engine.world, false);
  MEngine.clear(pw.engine);
}

export function launchBird(pw: PhysicsWorld, vx: number, vy: number) {
  if (pw.bird.body) {
    Composite.remove(pw.world, pw.bird.body);
  }

  const body = Bodies.circle(
    LAUNCH_ORIGIN[0],
    toMatterY(LAUNCH_ORIGIN[1]),
    BIRD_RADIUS,
    {
      density: BIRD_DENSITY,
      friction: BIRD_FRICTION,
      frictionStatic: BIRD_FRICTION,
      frictionAir: BIRD_FRICTION_AIR,
      restitution: BIRD_RESTITUTION,
      label: "bird",
    },
  );
  Matter.Body.setVelocity(
    body,
    toMatterVelocity(vx * MATTER_LAUNCH_SCALE, vy * MATTER_LAUNCH_SCALE),
  );
  Composite.add(pw.world, body);
  pw.bird.body = body;
  pw.accumulatorMs = 0;
  pw.flightTimeS = 0;
  pw.settleRestTimeS = 0;
  pw.lastBirdSample = null;
  pw.contactHandled.clear();
  pw.birdTrailStopped = false;
}

export function removeBird(pw: PhysicsWorld) {
  if (!pw.bird.body) return;
  Composite.remove(pw.world, pw.bird.body);
  pw.bird.body = null;
}

export function birdPos(pw: PhysicsWorld): { x: number; y: number } | null {
  if (!pw.bird.body) return null;
  return bodyPos(pw.bird.body);
}

function updateSettleRest(pw: PhysicsWorld, frameDelta: number) {
  const body = pw.bird.body;
  if (!body) {
    pw.settleRestTimeS = 0;
    pw.lastBirdSample = null;
    return;
  }

  const pos = bodyPos(body);
  const speed = Math.hypot(body.velocity.x, body.velocity.y);
  const vyThree = -body.velocity.y;

  let movePerS = 0;
  if (pw.lastBirdSample && frameDelta > 0) {
    movePerS =
      Math.hypot(pos.x - pw.lastBirdSample.x, pos.y - pw.lastBirdSample.y) /
      frameDelta;
  }
  pw.lastBirdSample = { x: pos.x, y: pos.y };

  const calm =
    speed < REST_SPEED &&
    Math.abs(vyThree) < REST_VERTICAL_SPEED &&
    movePerS < REST_MOVE_PER_S;

  if (calm) {
    pw.settleRestTimeS += frameDelta;
  } else {
    pw.settleRestTimeS = 0;
  }
}

export function isBirdSettled(pw: PhysicsWorld): boolean {
  const body = pw.bird.body;
  if (!body || pw.flightTimeS < MIN_FLIGHT_BEFORE_SETTLE_S) return false;

  if (pw.settleRestTimeS >= SETTLE_REST_DURATION_S) return true;

  return pw.flightTimeS >= MAX_FLIGHT_S;
}

export function applyBlockHit(pw: PhysicsWorld, block: RuntimeBlock, impact: number) {
  if (!block.alive || impact < BLOCK_BREAK_SPEED) return;
  destroyBlock(pw, block);
}

export function destroyBlock(
  pw: PhysicsWorld,
  block: RuntimeBlock,
  burstX?: number,
  burstY?: number,
) {
  if (!block.alive) return;
  block.alive = false;
  const pos =
    burstX !== undefined && burstY !== undefined
      ? { x: burstX, y: burstY }
      : bodyPos(block.body);
  Composite.remove(pw.world, block.body);
  spawnBreakBurst(pw.particlePool, pos.x, pos.y);
}

export function killPig(pw: PhysicsWorld) {
  if (!pw.pig.alive || !pw.pig.body) return;
  const pos = bodyPos(pw.pig.body);
  pw.pig.deathX = pos.x;
  pw.pig.deathY = pos.y;
  pw.pig.alive = false;
  Composite.remove(pw.world, pw.pig.body);
  pw.pig.body = null;
}

export function allPigsDefeated(pw: PhysicsWorld): boolean {
  return !pw.pig.alive;
}

export function tickPigFallDefeat(pw: PhysicsWorld) {
  if (!pw.pig.alive || !pw.pig.body) return;
  const { y } = bodyPos(pw.pig.body);
  if (y <= PIG_DEFEAT_Y) killPig(pw);
}

export function stepPhysics(pw: PhysicsWorld, delta: number) {
  const frameDelta = Math.min(delta, PHYSICS_MAX_FRAME_DELTA);
  if (pw.bird.body) {
    pw.flightTimeS += frameDelta;
    updateSettleRest(pw, frameDelta);
  }

  pw.accumulatorMs += frameDelta * 1000;

  let steps = 0;
  while (
    pw.accumulatorMs >= PHYSICS_STEP_MS &&
    steps < PHYSICS_MAX_CATCHUP_STEPS
  ) {
    const snap = snapshotVelocities(pw.world);
    stepEngine(pw.engine, 1);
    processImpacts(pw, snap);
    pw.accumulatorMs -= PHYSICS_STEP_MS;
    steps++;
  }

  tickPigFallDefeat(pw);
}

export function pigPosition(pw: PhysicsWorld): { x: number; y: number } | null {
  if (!pw.pig.alive || !pw.pig.body) return null;
  return bodyPos(pw.pig.body);
}
