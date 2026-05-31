import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { SVGLoader } from "three-stdlib";
import slingLeftUrl from "../../assets/SlingLeft.svg";
import { colors } from "../../theme/colors";
import { PLATFORM_TOP, SLING_ORIGIN_X, Z } from "./constants";
import { SLING_MESH_SCALE, SLING_SVG_ANCHOR } from "./slingSvgLayout";

export function SlingLeftMesh() {
  const svg = useLoader(SVGLoader, slingLeftUrl);

  const geometries = useMemo(() => {
    const shapes = svg.paths.flatMap((path) => path.toShapes(true));
    return shapes.map((shape) => new THREE.ShapeGeometry(shape));
  }, [svg]);

  return (
    <group
      position={[SLING_ORIGIN_X, PLATFORM_TOP, Z.slingLeft]}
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
