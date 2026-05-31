import {
  RENDER_ORDER_STAGE,
  STAGE_COLOR,
  STAGE_DEPTH,
  STAGE_WIDTH,
  STAGE_Y,
  WORLD_SCALE,
} from "./constants";

export function StageMesh() {
  return (
    <mesh position={[0, STAGE_Y - STAGE_DEPTH / 2, 0]} renderOrder={RENDER_ORDER_STAGE}>
      <boxGeometry args={[STAGE_WIDTH, STAGE_DEPTH, 2 * WORLD_SCALE]} />
      <meshBasicMaterial color={STAGE_COLOR} />
    </mesh>
  );
}
