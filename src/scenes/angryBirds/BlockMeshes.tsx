import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import { colors } from "../../theme/colors";
import { Z } from "./constants";
import { bodyAngle, bodyPos } from "./coords";
import type { RuntimeBlock } from "./types";

type Props = {
  blocks: RuntimeBlock[];
};

type BlockRefs = {
  group: Group;
  mesh: Mesh;
};

export function BlockMeshes({ blocks }: Props) {
  const refs = useRef<Map<string, BlockRefs>>(new Map());

  useFrame(() => {
    for (const block of blocks) {
      const r = refs.current.get(block.def.id);
      if (!r) continue;

      r.group.visible = block.alive;
      if (!block.alive) continue;

      const { x, y } = bodyPos(block.body);
      r.group.position.set(x, y, Z.blocks);
      r.group.rotation.z = bodyAngle(block.body);
    }
  });

  return (
    <>
      {blocks.map((block) => (
        <group
          key={block.def.id}
          ref={(g) => {
            if (!g) return;
            refs.current.set(block.def.id, {
              group: g,
              mesh: g.children[0] as Mesh,
            });
          }}
          visible={block.alive}
        >
          <mesh>
            <planeGeometry args={[block.def.w, block.def.h]} />
            <meshBasicMaterial color={colors.ink} />
          </mesh>
        </group>
      ))}
    </>
  );
}
