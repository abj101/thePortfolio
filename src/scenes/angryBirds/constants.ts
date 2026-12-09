import {
  SLING_SVG_FORK_LEFT,
  SLING_SVG_FORK_RIGHT,
  SLING_SVG_POCKET,
  slingSvgToWorld,
} from "./slingSvgLayout";

export const ASPECT = 480 / 320;
export const WORLD_H = 8;
export const WORLD_W = WORLD_H * ASPECT;

export const LAUNCH_POWER = 2;
// Matter launch speeds are much lower than the old custom integrator.
export const MATTER_LAUNCH_SCALE = 0.3;
export const MAX_DRAG = 1.2;
export const MIN_DRAG = MAX_DRAG * 0.4;
export const PIG_RADIUS = 0.36;
export const BIRD_RADIUS = PIG_RADIUS;

export const GROUND_TOP = -WORLD_H / 2 + 0.8;
export const GROUND_HALF_H = 0.025;
export const GROUND_Y = GROUND_TOP - GROUND_HALF_H;
export const GROUND_PHYSICS_H = 1;

export const PLATFORM_W = 1.55;
export const PLATFORM_H = 0.38;
export const SLING_ORIGIN_X = -3.42;
export const PLATFORM_X = SLING_ORIGIN_X;
export const PLATFORM_Y = GROUND_TOP + PLATFORM_H / 2;
export const PLATFORM_TOP = GROUND_TOP + PLATFORM_H;

export const LAUNCH_ORIGIN = slingSvgToWorld(
  SLING_ORIGIN_X,
  PLATFORM_TOP,
  SLING_SVG_POCKET.x,
  SLING_SVG_POCKET.y,
);
export const SLING_FORK_LEFT = slingSvgToWorld(
  SLING_ORIGIN_X,
  PLATFORM_TOP,
  SLING_SVG_FORK_LEFT.x,
  SLING_SVG_FORK_LEFT.y,
);
export const SLING_FORK_RIGHT = slingSvgToWorld(
  SLING_ORIGIN_X,
  PLATFORM_TOP,
  SLING_SVG_FORK_RIGHT.x,
  SLING_SVG_FORK_RIGHT.y,
);
export const SLING_DEFAULT_AIM: [number, number] = [-1, -0.35];
const RESERVE_BIRD_GAP = BIRD_RADIUS * 2.15;
const RESERVE_STAGE_CLEARANCE = 0.12;
const PLATFORM_LEFT = SLING_ORIGIN_X - PLATFORM_W / 2;
const RESERVE_SLOT_FRONT_X =
  PLATFORM_LEFT - RESERVE_STAGE_CLEARANCE - BIRD_RADIUS;
export const RESERVE_BIRD_Y = GROUND_TOP + BIRD_RADIUS;
export const RESERVE_BIRD_POSITIONS: [number, number][] = [
  [RESERVE_SLOT_FRONT_X, RESERVE_BIRD_Y],
  [RESERVE_SLOT_FRONT_X - RESERVE_BIRD_GAP, RESERVE_BIRD_Y],
];

export const BIRD_HOP_DURATION_S = 0.55;
export const BIRD_HOP_ARC_HEIGHT = 0.45;
export const RESERVE_QUEUE_SHIFT_DURATION_S = 0.5;

export const STAR_REVEAL_INTERVAL = 400;
export const VICTORY_STARS = 3;
export const COMPLETE_DELAY = 1800;
export const LEVEL_FADE_DURATION_S = 0.85;
export const PIG_DEFEAT_Y = GROUND_TOP;
export const SETTLE_MS = 700;
export const TRAIL_SPAWN_INTERVAL = 0.03375;
export const TRAIL_DOT_RADIUS = 0.07;
export const TRAIL_DOT_OPACITY = 0.425;
export const TRAIL_FADE_RATE = 2.2;

export const REST_SPEED = 0.35;
export const REST_VERTICAL_SPEED = 0.22;
export const REST_MOVE_PER_S = 0.18;
export const SETTLE_REST_DURATION_S = 0.65;
export const MIN_FLIGHT_BEFORE_SETTLE_S = 1;
export const MAX_FLIGHT_S = 8;
export const TRAIL_COUNT =
  Math.ceil(MAX_FLIGHT_S / TRAIL_SPAWN_INTERVAL) + 4;
export const PLAYFIELD_HALF_W = WORLD_W / 2;
export const PLAYFIELD_HALF_H = WORLD_H / 2;
export const PLAYFIELD_MIN_X = -PLAYFIELD_HALF_W + BIRD_RADIUS;
export const PLAYFIELD_MAX_X = PLAYFIELD_HALF_W - BIRD_RADIUS;
export const PLAYFIELD_MAX_Y = PLAYFIELD_HALF_H - BIRD_RADIUS;
/** Keep dynamic hulls inside the visible playfield (rotated block corners). */
export const PLAYFIELD_BOUND_INSET = 0.04;
export const PLAYFIELD_WALL_THICKNESS = 1;
export const WALL_RESTITUTION = 0.15;
export const DYNAMIC_BODY_SLOP = 0.01;

export const BLOCK_BREAK_SPEED = 0.35;
export const MATTER_GRAVITY_Y = 0.14;
export const PHYSICS_HZ = 60;
export const PHYSICS_STEP_MS = 1000 / PHYSICS_HZ;
export const PHYSICS_TIME_SCALE = 0.5;
export const PHYSICS_MAX_CATCHUP_STEPS = 1;
export const PHYSICS_MAX_FRAME_DELTA = 0.05;
export const TOWER_SETTLE_STEPS = 120;

export const SURFACE_FRICTION = 0.02;
export const SURFACE_RESTITUTION = 0.82;

export const BLOCK_DENSITY = 0.0012;
export const BLOCK_FRICTION = 0.45;
export const BLOCK_RESTITUTION_MATTER = 0.12;
export const PIG_DENSITY = 0.003;
export const PIG_FRICTION = 0.2;
export const PIG_RESTITUTION = 0.35;
export const BIRD_DENSITY = 0.002;
export const BIRD_FRICTION = 0.02;
export const BIRD_RESTITUTION = 0.88;
export const BIRD_FRICTION_AIR = 0.006;

export const PARTICLE_POOL_SIZE = 32;
export const PARTICLE_BURST_COUNT = 8;
export const PARTICLE_LIFE = 0.45;
export const PARTICLE_GRAVITY = -12;

export { DEBUG_MODE as DEBUG_HITBOXES } from "../../debugMode";

export const Z = {
  ground: 0,
  reserveBirds: 0.02,
  platform: 0.03,
  sling: 0.038,
  slingLeft: 0.056,
  blocks: 0.04,
  slingBandRight: 0.049, // behind bird in pocket
  slingBandLeft: 0.052, // in front of bird
  actors: 0.05,
  particles: 0.06,
  fadeVeil: 0.11,
  aimHit: 0.12,
} as const;
