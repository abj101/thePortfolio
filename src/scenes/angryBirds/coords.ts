// Three +y up; Matter +y down — flip Y only at the boundary.
import type { Body } from "matter-js";

export function toMatterY(y: number): number {
  return -y;
}

export function fromMatterY(y: number): number {
  return -y;
}

export function bodyPos(body: Body): { x: number; y: number } {
  return { x: body.position.x, y: fromMatterY(body.position.y) };
}

export function bodyAngle(body: Body): number {
  return -body.angle;
}

export function toMatterVelocity(vx: number, vy: number): { x: number; y: number } {
  return { x: vx, y: -vy };
}
