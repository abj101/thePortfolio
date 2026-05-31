import Matter, { type World } from "matter-js";
import {
  STAGE_BOTTOM,
  STAGE_COLLIDER_THICK,
  STAGE_DEPTH,
  STAGE_HALF,
  STAGE_SURFACE_Y,
  STAGE_WIDTH,
  SURFACE_FRICTION,
  SURFACE_RESTITUTION,
} from "./constants";
import { toMatterY } from "./coords";
import type { Hitbox } from "./ledgeHitboxes";

const { Bodies, Composite } = Matter;

export const STAGE_LABEL_DECK = "stage-deck";
export const STAGE_LABEL_UNDERSIDE = "stage-underside";
export const STAGE_LABEL_SIDE_LEFT = "stage-side-left";
export const STAGE_LABEL_SIDE_RIGHT = "stage-side-right";

const CATEGORY_STAGE_DECK = 0x0001;
const CATEGORY_FIGHTER = 0x0002;
const CATEGORY_STAGE_WALL = 0x0004;

export function stageDeckCollisionFilter() {
  return {
    category: CATEGORY_STAGE_DECK,
    mask: CATEGORY_FIGHTER,
  };
}

export function stageWallCollisionFilter() {
  return {
    category: CATEGORY_STAGE_WALL,
    mask: CATEGORY_FIGHTER,
  };
}

export function fighterCollisionFilter() {
  return {
    category: CATEGORY_FIGHTER,
    mask: CATEGORY_STAGE_DECK | CATEGORY_STAGE_WALL,
  };
}

function staticDeckOptions(label: string) {
  return {
    isStatic: true,
    label,
    friction: SURFACE_FRICTION,
    frictionStatic: SURFACE_FRICTION,
    restitution: SURFACE_RESTITUTION,
    collisionFilter: stageDeckCollisionFilter(),
  };
}

function staticWallOptions(label: string) {
  return {
    isStatic: true,
    label,
    friction: SURFACE_FRICTION,
    frictionStatic: SURFACE_FRICTION,
    restitution: SURFACE_RESTITUTION,
    collisionFilter: stageWallCollisionFilter(),
  };
}

// Debug underside — collision mask 0 so fighters never hit it.
function staticUndersideOptions(label: string) {
  return {
    isStatic: true,
    label,
    collisionFilter: { category: 0x0008, mask: 0 },
  };
}

export function stageColliderHitboxes(): Hitbox[] {
  const t = STAGE_COLLIDER_THICK;
  const deckT = Math.max(t * 3, 0.2); // thicker than sides — less spawn tunneling
  const deckY = STAGE_SURFACE_Y - deckT / 2;
  const underY = STAGE_BOTTOM + t / 2;
  const sideH = STAGE_DEPTH + t * 2;
  const sideY = STAGE_SURFACE_Y - STAGE_DEPTH / 2;
  return [
    { x: 0, y: deckY, w: STAGE_WIDTH, h: deckT },
    { x: 0, y: underY, w: STAGE_WIDTH, h: t },
    { x: -STAGE_HALF - t / 2, y: sideY, w: t, h: sideH },
    { x: STAGE_HALF + t / 2, y: sideY, w: t, h: sideH },
  ];
}

export function buildStageBodies(world: World): void {
  const [deck, underside, sideLeft, sideRight] = stageColliderHitboxes();

  Composite.add(world, [
    Bodies.rectangle(deck.x, toMatterY(deck.y), deck.w, deck.h, staticDeckOptions(STAGE_LABEL_DECK)),
    Bodies.rectangle(
      underside.x,
      toMatterY(underside.y),
      underside.w,
      underside.h,
      staticUndersideOptions(STAGE_LABEL_UNDERSIDE),
    ),
    Bodies.rectangle(
      sideLeft.x,
      toMatterY(sideLeft.y),
      sideLeft.w,
      sideLeft.h,
      staticWallOptions(STAGE_LABEL_SIDE_LEFT),
    ),
    Bodies.rectangle(
      sideRight.x,
      toMatterY(sideRight.y),
      sideRight.w,
      sideRight.h,
      staticWallOptions(STAGE_LABEL_SIDE_RIGHT),
    ),
  ]);
}

export function isStageDeckLabel(label: string): boolean {
  return label === STAGE_LABEL_DECK;
}
