export const VIEW_WIDTH = 16;
export const VIEW_HEIGHT = 14;
export const VIEW_HALF_X = VIEW_WIDTH / 2;
export const VIEW_CENTER_Y = -0.5;
export const VIEW_BOTTOM = VIEW_CENTER_Y - VIEW_HEIGHT / 2;
export const VIEW_TOP = VIEW_CENTER_Y + VIEW_HEIGHT / 2;
export const BLAST_INSET_X = 5;
export const BLAST_INSET_Y = 4;
export const BLAST_HALF_X = VIEW_HALF_X + BLAST_INSET_X;
export const BLAST_BOTTOM = VIEW_BOTTOM - BLAST_INSET_Y;
export const BLAST_TOP = VIEW_TOP + BLAST_INSET_Y;
export const BLAST_DEEP_MARGIN = 2.5;
export const MIN_KO_LAUNCH_SPEED = 4;

export const WORLD_SCALE = 0.8;
// Combat hurtbox only — tighter than BODY_VISUAL_H; bottom edge at feet.
export const HURT_W = 0.25;
export const HURT_H = 0.48;
export const BODY_VISUAL_H = 0.8;
export const STAGE_WIDTH = 12 * WORLD_SCALE;
export const STAGE_HALF = STAGE_WIDTH / 2;
export const STAGE_Y = -3 * WORLD_SCALE;
export const STAGE_DEPTH = BODY_VISUAL_H;
export const STAGE_MESH_Z_HALF = WORLD_SCALE;
export const FIGHTER_RENDER_Z = STAGE_MESH_Z_HALF + 0.05;
export const RENDER_ORDER_STAGE = 0;
export const RENDER_ORDER_FIGHTER = 10;
export const STAGE_SURFACE_Y = STAGE_Y;
export const STAGE_BOTTOM = STAGE_SURFACE_Y - STAGE_DEPTH;
export const FEET_BELOW_ORIGIN = 0.3 * WORLD_SCALE;
export const GROUND_Y = STAGE_SURFACE_Y + FEET_BELOW_ORIGIN;
// pos[1] is group origin above feet; hurtbox center offset lines bottom up with feet.
export const HURT_CENTER_Y_OFFSET = HURT_H / 2 - FEET_BELOW_ORIGIN;
export const LAND_SURFACE_EPS = 0.12 * WORLD_SCALE;
export const GROUND_CHECK_W = 0.45 * WORLD_SCALE * 0.48;
export const GROUND_CHECK_H = 0.06 * WORLD_SCALE;
export const CPU_GROUND_CHECK_W = GROUND_CHECK_W * 1.1;
export const SPAWN_X = STAGE_HALF * 0.55;
export const GRAVITY = -20;
export const JUMP_FORCE = 9;
export const FALL_CLIP_VEL = -1.25;
export const MOVE_SPEED = 6;
export const AIR_MOVE_SPEED = 8.5;
export const AIR_ACCEL = 55;
export const MOVE_SPEED_CPU = 4.2;
export const HIT_DAMAGE = 8;
export const HIT_BKB = 30;
export const HIT_KBG = 100;
export const FIGHTER_WEIGHT = 100;
export const KB_TO_SPEED = 0.09;
export const CPU_PASSIVE_MIN = 2.5;
export const CPU_PASSIVE_MAX = 3.5;
export const CPU_AGGRESSIVE_MIN = 2;
export const CPU_AGGRESSIVE_MAX = 3;
export const CPU_PASSIVE_SPEED = MOVE_SPEED_CPU * 0.5;
export const CPU_PASSIVE_SPACING = 2.5 * WORLD_SCALE;
export const CPU_JUMP_LEDGE_BUFFER = 0.75 * WORLD_SCALE;
export const CPU_REACTION_DELAY_FRAMES = 20;
export const CPU_SPACING_DEADBAND = 0.55;
export const CPU_ERROR_RATE = 0.07;
export const CPU_POST_HIT_APPROACH_LOCK_S = 0.45;
export const CPU_DIRECTION_COMMIT_FRAMES = 14;
export const CPU_ATTACK_COMMIT_S = 0.65;
export const CPU_COMBO_CHANCE = 0.25;
export const HITSTUN_BASE_S = 0.1;
export const HITSTUN_PER_KB_S = 0.0035;
export const LAUNCH_ANGLE = (30 * Math.PI) / 180;
export const HITSTOP_FRAMES = 6;
export const ATTACK_DURATION = 0.25;
export const ATTACK_COOLDOWN = 0.28;
export const ATTACK_FORWARD_SPEED = 2.6;
export const ATTACK2_FORWARD_SPEED = 3.1;
export const ATTACK3_FORWARD_SPEED = 3.6;
export const COMPLETE_DELAY_MS = 1200;
export const KO_FADE_MS = 300;
export const PLAYER_STOCKS = 3;
export const CPU_STOCKS = 1;
export const INTRO_MS = 2500;
export const INTRO_MS_REDUCED = 800;

export const CPU_HURT_W = HURT_W * 1.15;
export const BODY_HALF_H = HURT_H / 2;
export const PLAYER_COLOR = "#1A1A1A";
export const CPU_COLOR = "#555550";
export const STAGE_COLOR = "#2a2824";

export const LEDGE_GRAB_SIZE = 0.35 * WORLD_SCALE;
// Hand height as fraction of body (not per-frame sprite alpha).
export const LEDGE_GRAB_DROP_FROM_BODY_TOP_FRAC = 0.43;
export const STAGE_LEDGE_GRAB_SIZE = LEDGE_GRAB_SIZE * 1.5;
export const LEDGE_HANG_FACE_INSET = 0.01 * WORLD_SCALE;
export const LEDGE_HANG_WALL_OFFSET = 0.1;
export const WALL_GRAB_ABOVE_STAGE = LAND_SURFACE_EPS;
export const WALL_ATTACH_MAX_VY = 2.5;
export const WALL_JUMP_H = 7;
export const WALL_COYOTE_S = 0.12;
export const WALL_REGRAB_LOCK_S = 0.2;

export const SPRITE_H = BODY_VISUAL_H;
export const SPRITE_W = SPRITE_H * (96 / 64);
export const SPRITE_IDLE_FEET_NORM_BOTTOM = 0.344;
export const SPRITE_FEET_ART_CORRECTION = 0.5 * SPRITE_IDLE_FEET_NORM_BOTTOM;
export const SPRITE_FEET_NUDGE_FRAC = 0.05;
export const STAGE_FLOAT_SNAP_FRAC = 0.45;
export const SPRITE_FEET_Y =
  SPRITE_H * 0.5 -
  FEET_BELOW_ORIGIN -
  SPRITE_FEET_ART_CORRECTION * SPRITE_H +
  SPRITE_FEET_NUDGE_FRAC * SPRITE_H;

// Gameplay gravity in applyFighterForces; Matter engine gravity stays off.
export const PHYSICS_HZ = 60;
export const PHYSICS_STEP_MS = 1000 / PHYSICS_HZ;
export const PHYSICS_TIME_SCALE = 1;
export const PHYSICS_MAX_CATCHUP_STEPS = 1;
export const PHYSICS_MAX_FRAME_DELTA = 0.05;
export const KO_GRACE_AFTER_INTRO_S = 0.75;
// Ignore Matter position pops larger than this (spawn settle).
export const PHYSICS_POS_POP_THRESHOLD = 2.5;
export const MATTER_GRAVITY_Y = 0;
export const STAGE_COLLIDER_THICK = 0.08 * WORLD_SCALE;
export const SURFACE_FRICTION = 0.02;
export const SURFACE_RESTITUTION = 0;
export const FIGHTER_DENSITY = 0.002;
export const FIGHTER_FRICTION = 0;
export const FIGHTER_FRICTION_AIR = 0.01;
export const FIGHTER_RESTITUTION = 0;

export const FIGHTER_LABEL_PLAYER = "fighter-player";
export const FIGHTER_LABEL_CPU = "fighter-cpu";
export const STAGE_SETTLE_STEPS = 40;
