import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { colors } from "../../theme/colors";
import { PIG_RADIUS, Z } from "./constants";
import { bodyPos } from "./coords";
import type { PigState } from "./types";

type Props = {
  pig: PigState;
};

export function PigMesh({ pig }: Props) {
  const aliveRef = useRef<Group>(null);
  const deadRef = useRef<Group>(null);

  useFrame(() => {
    if (pig.alive && pig.body && aliveRef.current) {
      aliveRef.current.visible = true;
      const { x, y } = bodyPos(pig.body);
      aliveRef.current.position.set(x, y, Z.actors);
      if (deadRef.current) deadRef.current.visible = false;
    } else if (!pig.alive && deadRef.current) {
      if (aliveRef.current) aliveRef.current.visible = false;
      deadRef.current.visible = true;
      deadRef.current.position.set(pig.deathX, pig.deathY, Z.actors);
    }
  });

  return (
    <>
      <group ref={aliveRef} visible={pig.alive}>
        <mesh>
          <circleGeometry args={[PIG_RADIUS, 24]} />
          <meshBasicMaterial color={colors.mist} />
        </mesh>
      </group>
      <group ref={deadRef} visible={!pig.alive}>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <planeGeometry args={[PIG_RADIUS * 1.6, 0.06]} />
          <meshBasicMaterial color={colors.ink} />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 4]}>
          <planeGeometry args={[PIG_RADIUS * 1.6, 0.06]} />
          <meshBasicMaterial color={colors.ink} />
        </mesh>
      </group>
    </>
  );
}
