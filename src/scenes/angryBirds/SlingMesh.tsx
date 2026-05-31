import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { SVGLoader } from "three-stdlib";
import slingUrl from "../../assets/Sling.svg";
import { colors } from "../../theme/colors";
import {
  PLATFORM_TOP,
  SLING_ORIGIN_X,
  Z,
} from "./constants";
import {
  SLING_SVG_ANCHOR,
  SLING_MESH_SCALE,
} from "./slingSvgLayout";

export function SlingMesh() {
  const svg = useLoader(SVGLoader, slingUrl);

  const geometries = useMemo(() => {
    const shapes = svg.paths.flatMap((path) => path.toShapes(true));
    return shapes.map((shape) => new THREE.ShapeGeometry(shape));
  }, [svg]);

  return (
    <group
      position={[SLING_ORIGIN_X, PLATFORM_TOP, Z.sling]}
      scale={[SLING_MESH_SCALE, -SLING_MESH_SCALE, 1]}
    >
      <group position={[-SLING_SVG_ANCHOR.x, -SLING_SVG_ANCHOR.y, 0]}>
        {geometries.map((geometry, i) => (
          <mesh key={i} geometry={geometry}>
            <meshBasicMaterial color={colors.ink} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
