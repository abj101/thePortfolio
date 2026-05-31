import Matter, { type Body, type Engine, type World } from "matter-js";
import type { HurtboxRole } from "./aabb";
import {
  FIGHTER_DENSITY,
  FIGHTER_FRICTION,
  FIGHTER_FRICTION_AIR,
  FIGHTER_LABEL_CPU,
  FIGHTER_LABEL_PLAYER,
  FIGHTER_RESTITUTION,
  GROUND_Y,
  LAND_SURFACE_EPS,
  MATTER_GRAVITY_Y,
  PHYSICS_MAX_CATCHUP_STEPS,
  PHYSICS_MAX_FRAME_DELTA,
  PHYSICS_STEP_MS,
  PHYSICS_TIME_SCALE,
  SPAWN_X,
  PHYSICS_POS_POP_THRESHOLD,
  STAGE_SURFACE_Y,
  STAGE_SETTLE_STEPS,
} from "./constants";
import {
  bodyCenterFromGroupOrigin,
  groupOriginFromBodyCenter,
  matterBodyDims,
} from "./fighterCollider";
import { bodyPos, toMatterY } from "./coords";
import {
  buildStageBodies,
  fighterCollisionFilter,
  isStageDeckLabel,
} from "./stageColliders";
import { isPastLedge, ledgeOverlapSide } from "./ledgeHitboxes";
import { fighterFeetY, isOnStage } from "./stagePhysics";
import type { Vec2 } from "./types";

const { Engine: MEngine, Bodies, Composite, Body: MBody } = Matter;

const MATTER_STEP_MS = PHYSICS_STEP_MS * PHYSICS_TIME_SCALE;

export type SmashPhysicsWorld = {
  engine: Engine;
  world: World;
  playerBody: Body;
  cpuBody: Body;
  accumulatorMs: number;
  playerGrounded: boolean;
  cpuGrounded: boolean;
};

function fighterBodyOptions(label: string) {
  return {
    label,
    density: FIGHTER_DENSITY,
    friction: FIGHTER_FRICTION,
    frictionAir: FIGHTER_FRICTION_AIR,
    restitution: FIGHTER_RESTITUTION,
    collisionFilter: fighterCollisionFilter(),
    chamfer: { radius: 0 },
  };
}

function createFighterBody(
  spawnX: number,
  label: string,
  _role: HurtboxRole,
): Body {
  const dims = matterBodyDims();
  const pos: Vec2 = [spawnX, GROUND_Y];
  const center = bodyCenterFromGroupOrigin(pos, dims);
  return Bodies.rectangle(
    center.x,
    toMatterY(center.y),
    dims.w,
    dims.h,
    fighterBodyOptions(label),
  );
}

function updateGroundedFromPairs(pw: SmashPhysicsWorld) {
  pw.playerGrounded = false;
  pw.cpuGrounded = false;

  const pairs = pw.engine.pairs.list;
  for (let i = 0; i < pairs.length; i++) {
    const pair = pairs[i];
    if (!pair.isActive) continue;
    const a = pair.bodyA;
    const b = pair.bodyB;
    const deck =
      (isStageDeckLabel(a.label) && (b.label === FIGHTER_LABEL_PLAYER || b.label === FIGHTER_LABEL_CPU)) ||
      (isStageDeckLabel(b.label) && (a.label === FIGHTER_LABEL_PLAYER || a.label === FIGHTER_LABEL_CPU));
    if (!deck) continue;
    const fighter = a.label === FIGHTER_LABEL_PLAYER || a.label === FIGHTER_LABEL_CPU ? a : b;
    if (fighter.label === FIGHTER_LABEL_PLAYER) pw.playerGrounded = true;
    if (fighter.label === FIGHTER_LABEL_CPU) pw.cpuGrounded = true;
  }
}

function settleFightersOnStage(pw: SmashPhysicsWorld): void {
  const zero: Vec2 = [0, 0];
  const playerPos: Vec2 = [-SPAWN_X, GROUND_Y];
  const cpuPos: Vec2 = [SPAWN_X, GROUND_Y];
  syncFighterToBody(pw.playerBody, playerPos, zero, "player", { static: true });
  syncFighterToBody(pw.cpuBody, cpuPos, zero, "cpu", { static: true });
  for (let i = 0; i < STAGE_SETTLE_STEPS; i++) {
    MEngine.update(pw.engine, MATTER_STEP_MS);
  }
  syncFighterToBody(pw.playerBody, playerPos, zero, "player", { static: false });
  syncFighterToBody(pw.cpuBody, cpuPos, zero, "cpu", { static: false });
  updateGroundedFromPairs(pw);
}

export function createSmashPhysicsWorld(): SmashPhysicsWorld {
  const engine = MEngine.create({
    gravity: { x: 0, y: MATTER_GRAVITY_Y },
    positionIterations: 8,
    velocityIterations: 6,
  });
  const world = engine.world;
  buildStageBodies(world);

  const playerBody = createFighterBody(-SPAWN_X, FIGHTER_LABEL_PLAYER, "player");
  const cpuBody = createFighterBody(SPAWN_X, FIGHTER_LABEL_CPU, "cpu");
  Composite.add(world, [playerBody, cpuBody]);

  const pw: SmashPhysicsWorld = {
    engine,
    world,
    playerBody,
    cpuBody,
    accumulatorMs: 0,
    playerGrounded: true,
    cpuGrounded: true,
  };
  settleFightersOnStage(pw);
  return pw;
}

export function fighterBodyForRole(pw: SmashPhysicsWorld, role: HurtboxRole): Body {
  return role === "cpu" ? pw.cpuBody : pw.playerBody;
}

function feetOnDeckFallback(pos: Vec2, vel: Vec2): boolean {
  const feet = fighterFeetY(pos);
  if (!isOnStage(pos[0])) return false;
  if (feet < STAGE_SURFACE_Y - LAND_SURFACE_EPS) return false;
  const ledge = ledgeOverlapSide(pos);
  if (ledge !== 0 && isPastLedge(pos, ledge)) return false;
  if (feet > STAGE_SURFACE_Y + LAND_SURFACE_EPS && vel[1] > 0.15) return false;
  return feet <= STAGE_SURFACE_Y + LAND_SURFACE_EPS;
}

export function isFighterGrounded(
  pw: SmashPhysicsWorld,
  role: HurtboxRole,
  pos: Vec2,
  vel: Vec2,
): boolean {
  const fromMatter = role === "cpu" ? pw.cpuGrounded : pw.playerGrounded;
  return fromMatter || feetOnDeckFallback(pos, vel);
}

function clearBodyMotion(body: Body): void {
  MBody.setVelocity(body, { x: 0, y: 0 });
  MBody.setAngularVelocity(body, 0);
}

// Gameplay integrates position; Matter only resolves deck/wall overlap each step.
export function syncFighterToBody(
  body: Body,
  pos: Vec2,
  _vel: Vec2,
  _role: HurtboxRole,
  options: { static: boolean } = { static: false },
): void {
  const dims = matterBodyDims();
  const center = bodyCenterFromGroupOrigin(pos, dims);
  MBody.setStatic(body, options.static);
  MBody.setPosition(body, { x: center.x, y: toMatterY(center.y) });
  clearBodyMotion(body);
  MBody.setAngle(body, 0);
}

export function readFighterPositionFromBody(
  body: Body,
  pos: Vec2,
  _role: HurtboxRole,
  prevPos: Vec2,
  popThreshold: number = PHYSICS_POS_POP_THRESHOLD,
): void {
  const dims = matterBodyDims();
  const p = bodyPos(body);
  const origin = groupOriginFromBodyCenter(p.x, p.y, dims);
  const dx = origin[0] - prevPos[0];
  const dy = origin[1] - prevPos[1];
  const dist = Math.hypot(dx, dy);
  if (dist > popThreshold && dist > 1e-6) {
    const s = popThreshold / dist;
    pos[0] = prevPos[0] + dx * s;
    pos[1] = prevPos[1] + dy * s;
    const center = bodyCenterFromGroupOrigin(pos, dims);
    MBody.setPosition(body, { x: center.x, y: toMatterY(center.y) });
  } else {
    pos[0] = origin[0];
    pos[1] = origin[1];
  }
}

export function applyGroundedVelocity(vel: Vec2, grounded: boolean): void {
  if (grounded && vel[1] < 0) vel[1] = 0;
}

export function stepSmashPhysics(pw: SmashPhysicsWorld, delta: number): void {
  const frameDelta = Math.min(delta, PHYSICS_MAX_FRAME_DELTA);
  pw.accumulatorMs += frameDelta * 1000;

  let steps = 0;
  while (
    pw.accumulatorMs >= PHYSICS_STEP_MS &&
    steps < PHYSICS_MAX_CATCHUP_STEPS
  ) {
    MEngine.update(pw.engine, MATTER_STEP_MS);
    pw.accumulatorMs -= PHYSICS_STEP_MS;
    steps++;
  }

  if (steps > 0) {
    updateGroundedFromPairs(pw);
    clearBodyMotion(pw.playerBody);
    clearBodyMotion(pw.cpuBody);
  }
}

export function resetFighterBody(
  pw: SmashPhysicsWorld,
  role: HurtboxRole,
  spawnX: number,
): void {
  const body = fighterBodyForRole(pw, role);
  const pos: Vec2 = [spawnX, GROUND_Y];
  const vel: Vec2 = [0, 0];
  syncFighterToBody(body, pos, vel, role, { static: false });
  if (role === "cpu") {
    pw.cpuGrounded = true;
  } else {
    pw.playerGrounded = true;
  }
}

export function clearSmashPhysicsWorld(pw: SmashPhysicsWorld): void {
  MEngine.clear(pw.engine);
}

export function syncGameStateFromPhysics(
  pw: SmashPhysicsWorld,
  playerPos: Vec2,
  cpuPos: Vec2,
  playerVel: Vec2,
  cpuVel: Vec2,
): void {
  readFighterPositionFromBody(pw.playerBody, playerPos, "player", playerPos, Infinity);
  readFighterPositionFromBody(pw.cpuBody, cpuPos, "cpu", cpuPos, Infinity);
  playerVel[0] = 0;
  playerVel[1] = 0;
  cpuVel[0] = 0;
  cpuVel[1] = 0;
}
