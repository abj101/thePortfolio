import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Mesh } from "three";
import { colors } from "../../theme/colors";
import { PARTICLE_POOL_SIZE, Z } from "./constants";
import { particleOpacity } from "./breakParticles";
import type { ParticleSlot } from "./types";

type Props = {
  poolRef: RefObject<ParticleSlot[]>;
};

export function BreakParticleMeshes({ poolRef }: Props) {
  const meshRefs = useRef<(Mesh | null)[]>([]);

  useFrame(() => {
    const pool = poolRef.current;
    if (!pool) return;
    for (let i = 0; i < pool.length; i++) {
      const slot = pool[i];
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      if (slot.life <= 0) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;
      mesh.position.set(slot.x, slot.y, Z.particles);
      mesh.rotation.z = slot.rz;
      const s = slot.size;
      mesh.scale.set(s, s, 1);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.color.set(slot.color);
      mat.opacity = particleOpacity(slot);
    }
  });

  return (
    <>
      {Array.from({ length: PARTICLE_POOL_SIZE }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            meshRefs.current[i] = m;
          }}
          visible={false}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            color={colors.ink}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}
