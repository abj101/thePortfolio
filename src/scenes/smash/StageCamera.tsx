import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { VIEW_CENTER_Y, VIEW_HEIGHT, VIEW_WIDTH } from "./constants";

export function StageCamera() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    camera.position.set(0, VIEW_CENTER_Y, 10);
    camera.zoom = Math.min(size.width / VIEW_WIDTH, size.height / VIEW_HEIGHT);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useFrame(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    camera.position.set(0, VIEW_CENTER_Y, 10);
    camera.zoom = Math.min(size.width / VIEW_WIDTH, size.height / VIEW_HEIGHT);
    camera.updateProjectionMatrix();
  });

  return null;
}
