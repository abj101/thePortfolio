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

export function bodyVelocity(body: Body): { x: number; y: number } {
  return { x: body.velocity.x, y: -body.velocity.y };
}

export function toMatterVelocity(vx: number, vy: number): { x: number; y: number } {
  return { x: vx, y: -vy };
}
