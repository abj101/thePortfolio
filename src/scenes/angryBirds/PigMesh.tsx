import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { colors } from "../../theme/colors";
import { Z } from "./constants";
import { bodyPos } from "./coords";
import type { PigState } from "./types";

type Props = {
  pig: PigState;
};

export function PigMeshes({ pigs }: { pigs: PigState[] }) {
  return (
    <>
      {pigs.map((pig, i) => (
        <PigMesh key={i} pig={pig} />
      ))}
    </>
  );
}

export function PigMesh({ pig }: Props) {
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    if (!pig.alive || !pig.body) {
      group.visible = false;
      return;
    }
    group.visible = true;
    const { x, y } = bodyPos(pig.body);
    group.position.set(x, y, Z.actors);
  });

  return (
    <group ref={groupRef} visible={pig.alive}>
      <mesh>
        <circleGeometry args={[pig.radius, 24]} />
        <meshBasicMaterial color={colors.mist} />
      </mesh>
    </group>
  );
}
