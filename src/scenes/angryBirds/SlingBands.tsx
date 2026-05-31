import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Group, Mesh } from "three";
import { colors } from "../../theme/colors";
import { aimingBirdCenter, slingBandSegments } from "./slingBandGeometry";
import {
  SLING_BAND_FORK_WIDTH,
  bandStretchFactor,
  birdEndBandWidth,
  updateBandRibbonGeometry,
} from "./slingBandRibbon";
import type { GameState } from "./types";

type Props = {
  pullRef: RefObject<[number, number]>;
  draggingRef: RefObject<boolean>;
  gameStateRef: RefObject<GameState>;
};

const PULL_EPS = 1e-4;

function createRibbonGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(12), 3),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return geometry;
}

function BandRibbon({ meshRef }: { meshRef: RefObject<Mesh | null> }) {
  const geometry = useMemo(createRibbonGeometry, []);
  return (
    <mesh ref={meshRef} geometry={geometry} frustumCulled={false}>
      <meshBasicMaterial color={colors.ink} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function SlingBands({ pullRef, draggingRef, gameStateRef }: Props) {
  const groupRef = useRef<Group>(null);
  const leftMeshRef = useRef<Mesh>(null);
  const rightMeshRef = useRef<Mesh>(null);

  useFrame(() => {
    const aiming = gameStateRef.current === "AIMING";
    const [dx, dy] = pullRef.current;
    const touched =
      draggingRef.current || Math.hypot(dx, dy) > PULL_EPS;
    const group = groupRef.current;
    if (group) group.visible = aiming && touched;
    if (!aiming || !touched) return;

    const pull = pullRef.current;
    const stretchT = bandStretchFactor(pull);
    const birdWidth = birdEndBandWidth(stretchT);
    const { left, right } = slingBandSegments(pull);
    const birdCenter = aimingBirdCenter(pull);

    const leftGeo = leftMeshRef.current?.geometry;
    if (leftGeo) {
      updateBandRibbonGeometry(
        leftGeo,
        left,
        SLING_BAND_FORK_WIDTH,
        birdWidth,
        birdCenter,
      );
    }
    const rightGeo = rightMeshRef.current?.geometry;
    if (rightGeo) {
      updateBandRibbonGeometry(
        rightGeo,
        right,
        SLING_BAND_FORK_WIDTH,
        birdWidth,
        birdCenter,
      );
    }
  });

  return (
    <group ref={groupRef}>
      <BandRibbon meshRef={leftMeshRef} />
      <BandRibbon meshRef={rightMeshRef} />
    </group>
  );
}
