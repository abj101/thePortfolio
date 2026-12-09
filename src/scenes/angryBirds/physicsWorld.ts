import Matter, { type Body, type Engine, type World } from "matter-js";
import { spawnBreakBurst, spawnPigKillBurst } from "./breakParticles";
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
  DYNAMIC_BODY_SLOP,
  PLAYFIELD_BOUND_INSET,
  PLAYFIELD_HALF_H,
  PLAYFIELD_HALF_W,
  PLAYFIELD_WALL_THICKNESS,
  REST_SPEED,
  WALL_RESTITUTION,
  BLOCK_BREAK_SPEED,
  SURFACE_FRICTION,
  SURFACE_RESTITUTION,
  TOWER_SETTLE_STEPS,
  WORLD_W,
} from "./constants";
import { bodyPos, fromMatterY, toMatterVelocity, toMatterY } from "./coords";
import { ANGRY_BIRDS_LEVELS } from "./levels";
import type { BirdState, LevelDef, ParticleSlot, PigState, RuntimeBlock } from "./types";

const { Engine: MEngine, World: MWorld, Bodies, Body: MBody, Composite } = Matter;

export type PhysicsWorld = {
  engine: Engine;
  world: World;
  blocks: RuntimeBlock[];
  pigs: PigState[];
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
  const isWall = label.startsWith("wall-");
  return {
    isStatic: true,
    label,
    friction: SURFACE_FRICTION,
    frictionStatic: SURFACE_FRICTION,
    restitution: isWall ? WALL_RESTITUTION : SURFACE_RESTITUTION,
  };
}

function dynamicBodyOptions(extra: Matter.IChamferableBodyDefinition) {
  return { slop: DYNAMIC_BODY_SLOP, ...extra };
}

type VertexExtents = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

function vertexExtents(body: Body): VertexExtents {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const v of body.vertices) {
    const x = v.x;
    const y = fromMatterY(v.y);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY };
}

function dampOutboundVelocity(body: Body, dx: number, dyThree: number) {
  let { x: vx, y: vy } = body.velocity;
  if (dx > 0) vx = Math.max(0, vx) * 0.2;
  else if (dx < 0) vx = Math.min(0, vx) * 0.2;
  if (dyThree > 0) vy = Math.min(0, vy) * 0.2;
  else if (dyThree < 0) vy = Math.max(0, vy) * 0.2;
  MBody.setVelocity(body, { x: vx, y: vy });
  if (dx !== 0 || dyThree !== 0) {
    MBody.setAngularVelocity(body, body.angularVelocity * 0.45);
  }
}

function enforceBodyPlayfieldBounds(body: Body) {
  const { minX, maxX, minY, maxY } = vertexExtents(body);
  const inset = PLAYFIELD_BOUND_INSET;
  const minXBound = -PLAYFIELD_HALF_W + inset;
  const maxXBound = PLAYFIELD_HALF_W - inset;
  const minYBound = GROUND_TOP - inset;
  const maxYBound = PLAYFIELD_HALF_H - inset;

  let dx = 0;
  if (minX < minXBound) dx = minXBound - minX;
  else if (maxX > maxXBound) dx = maxXBound - maxX;

  let dyThree = 0;
  if (minY < minYBound) dyThree = minYBound - minY;
  else if (maxY > maxYBound) dyThree = maxYBound - maxY;

  if (dx === 0 && dyThree === 0) return;

  MBody.setPosition(body, {
    x: body.position.x + dx,
    y: body.position.y - dyThree,
  });
  dampOutboundVelocity(body, dx, dyThree);
}

function enforcePlayfieldBounds(pw: PhysicsWorld) {
  for (const block of pw.blocks) {
    if (block.alive) enforceBodyPlayfieldBounds(block.body);
  }
  for (const pig of pw.pigs) {
    if (pig.alive && pig.body) enforceBodyPlayfieldBounds(pig.body);
  }
  if (pw.bird.body) enforceBodyPlayfieldBounds(pw.bird.body);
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
  const wallT = PLAYFIELD_WALL_THICKNESS;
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
  level: LevelDef = ANGRY_BIRDS_LEVELS[0],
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
    const body = Bodies.rectangle(
      def.x,
      toMatterY(def.y),
      def.w,
      def.h,
      dynamicBodyOptions({
        density: BLOCK_DENSITY,
        friction: BLOCK_FRICTION,
        restitution: BLOCK_RESTITUTION_MATTER,
        label: `block:${def.id}`,
      }),
    );
    Composite.add(world, body);
    return { def, body, alive: true };
  });

  const pigs: PigState[] = level.pigs.map((def) => {
    const radius = def.r ?? PIG_RADIUS;
    const pigBody = Bodies.circle(
      def.x,
      toMatterY(def.y),
      radius,
      dynamicBodyOptions({
        density: PIG_DENSITY,
        friction: PIG_FRICTION,
        restitution: PIG_RESTITUTION,
        label: "pig",
      }),
    );
    Composite.add(world, pigBody);
    return {
      alive: true,
      body: pigBody,
      radius,
    };
  });

  const pw: PhysicsWorld = {
    engine,
    world,
    blocks,
    pigs,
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
    dynamicBodyOptions({
      density: BIRD_DENSITY,
      friction: BIRD_FRICTION,
      frictionStatic: BIRD_FRICTION,
      frictionAir: BIRD_FRICTION_AIR,
      restitution: BIRD_RESTITUTION,
      label: "bird",
    }),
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

export function findPigByBody(pw: PhysicsWorld, body: Body): PigState | undefined {
  return pw.pigs.find((p) => p.alive && p.body === body);
}

export function killPig(pw: PhysicsWorld, pig: PigState) {
  if (!pig.alive || !pig.body) return;
  const pos = bodyPos(pig.body);
  pig.alive = false;
  Composite.remove(pw.world, pig.body);
  pig.body = null;
  spawnPigKillBurst(pw.particlePool, pos.x, pos.y);
}

export function allPigsDefeated(pw: PhysicsWorld): boolean {
  return pw.pigs.every((p) => !p.alive);
}

export function tickPigFallDefeat(pw: PhysicsWorld) {
  for (const pig of pw.pigs) {
    if (!pig.alive || !pig.body) continue;
    const { y } = bodyPos(pig.body);
    if (y <= PIG_DEFEAT_Y) killPig(pw, pig);
  }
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
    enforcePlayfieldBounds(pw);
    pw.accumulatorMs -= PHYSICS_STEP_MS;
    steps++;
  }

  tickPigFallDefeat(pw);
}

