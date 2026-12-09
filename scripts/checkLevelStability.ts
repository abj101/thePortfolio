/**
 * Headless stability check for Angry Birds levels.
 * Builds each level exactly like the game (createPhysicsWorld includes the
 * initial settle), then simulates 12s of idle frames and asserts nothing
 * breaks, drifts, or tips over.
 *
 * Run with: npx tsx scripts/checkLevelStability.ts
 */
import { ANGRY_BIRDS_LEVELS } from "../src/scenes/angryBirds/levels";
import {
  createPhysicsWorld,
  destroyPhysicsWorld,
  stepPhysics,
} from "../src/scenes/angryBirds/physicsWorld";
import { bodyAngle, bodyPos } from "../src/scenes/angryBirds/coords";

const FRAME_S = 1 / 60;
const SIM_SECONDS = 12;
const MAX_BLOCK_DRIFT = 0.08;
const MAX_BLOCK_TILT_RAD = 0.05; // ~2.9 degrees
const MAX_PIG_DRIFT = 0.1;

let failed = false;

function check(ok: boolean, label: string, detail: string) {
  if (!ok) failed = true;
  console.log(`  ${ok ? "ok  " : "FAIL"} ${label.padEnd(20)} ${detail}`);
}

ANGRY_BIRDS_LEVELS.forEach((level, i) => {
  console.log(`\nLevel ${i + 1} (${level.blocks.length} blocks, ${level.pigs.length} pigs)`);
  const pw = createPhysicsWorld([], level);

  const blocks0 = pw.blocks.map((b) => ({
    ...bodyPos(b.body),
    a: bodyAngle(b.body),
  }));
  const pigs0 = pw.pigs.map((p) => bodyPos(p.body!));

  for (let f = 0; f < SIM_SECONDS * 60; f++) stepPhysics(pw, FRAME_S);

  pw.blocks.forEach((b, j) => {
    if (!b.alive) {
      check(false, `block ${b.def.id}`, "broke while idle");
      return;
    }
    const p = bodyPos(b.body);
    const drift = Math.hypot(p.x - blocks0[j].x, p.y - blocks0[j].y);
    const tilt = Math.abs(bodyAngle(b.body) - blocks0[j].a);
    check(
      drift < MAX_BLOCK_DRIFT && tilt < MAX_BLOCK_TILT_RAD,
      `block ${b.def.id}`,
      `drift=${drift.toFixed(3)} tilt=${((tilt * 180) / Math.PI).toFixed(2)}deg`,
    );
  });

  pw.pigs.forEach((p, j) => {
    if (!p.alive || !p.body) {
      check(false, `pig ${j}`, "died while idle");
      return;
    }
    const pos = bodyPos(p.body);
    const drift = Math.hypot(pos.x - pigs0[j].x, pos.y - pigs0[j].y);
    check(drift < MAX_PIG_DRIFT, `pig ${j}`, `drift=${drift.toFixed(3)}`);
  });

  destroyPhysicsWorld(pw);
});

console.log(failed ? "\nRESULT: FAIL" : "\nRESULT: PASS");
process.exit(failed ? 1 : 0);
