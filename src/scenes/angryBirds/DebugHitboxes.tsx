import {
  BIRD_RADIUS,
  GROUND_Y,
  LAUNCH_ORIGIN,
  PLATFORM_H,
  PLATFORM_W,
  PLATFORM_X,
  PLATFORM_Y,
  WORLD_H,
  WORLD_W,
} from "./constants";
import { bodyPos } from "./coords";
import type { PhysicsWorld } from "./physicsWorld";
import { colors } from "../../theme/colors";

type Props = {
  physics: PhysicsWorld | null;
};

export function DebugHitboxes({ physics }: Props) {
  return (
    <group>
      <mesh position={[0, 0, 0.5]}>
        <planeGeometry args={[WORLD_W, WORLD_H]} />
        <meshBasicMaterial
          color={colors.ink}
          wireframe
          transparent
          opacity={0.35}
          depthTest={false}
        />
      </mesh>
      <mesh position={[LAUNCH_ORIGIN[0], LAUNCH_ORIGIN[1], 0.5]}>
        <ringGeometry args={[BIRD_RADIUS - 0.015, BIRD_RADIUS, 32]} />
        <meshBasicMaterial color={colors.mist} depthTest={false} />
      </mesh>
      {physics?.blocks
        .filter((b) => b.alive)
        .map((b) => {
          const { w, h } = b.def;
          const { x, y } = bodyPos(b.body);
          return (
            <mesh key={b.def.id} position={[x, y, 0.5]}>
              <planeGeometry args={[w, h]} />
              <meshBasicMaterial
                color={colors.ink}
                wireframe
                depthTest={false}
              />
            </mesh>
          );
        })}
      {physics?.pigs
        .filter((p) => p.alive && p.body)
        .map((pig, i) => {
          const { x, y } = bodyPos(pig.body!);
          return (
            <mesh key={i} position={[x, y, 0.5]}>
              <ringGeometry args={[pig.radius - 0.015, pig.radius, 32]} />
              <meshBasicMaterial color={colors.mist} depthTest={false} />
            </mesh>
          );
        })}
      {physics?.bird.body ? (
        <mesh position={[bodyPos(physics.bird.body).x, bodyPos(physics.bird.body).y, 0.5]}>
          <ringGeometry args={[BIRD_RADIUS - 0.015, BIRD_RADIUS, 32]} />
          <meshBasicMaterial color={colors.mist} depthTest={false} />
        </mesh>
      ) : null}
      <mesh position={[0, GROUND_Y, 0.5]}>
        <planeGeometry args={[WORLD_W, 0.02]} />
        <meshBasicMaterial color={colors.ink} depthTest={false} />
      </mesh>
      <mesh position={[PLATFORM_X, PLATFORM_Y, 0.5]}>
        <planeGeometry args={[PLATFORM_W, PLATFORM_H]} />
        <meshBasicMaterial color={colors.ink} wireframe depthTest={false} />
      </mesh>
    </group>
  );
}
