import { useCallback, useLayoutEffect, useRef } from "react";
import { PLAYFIELD_SCREEN_FRAME_ID } from "./playfieldChrome";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const BEZEL_INSET_PX = 12;

type R3fOrthographicCamera = THREE.OrthographicCamera & { manual?: boolean };

function getPlayfieldFrame(): HTMLElement | null {
  return document.getElementById(PLAYFIELD_SCREEN_FRAME_ID);
}

function applyOrthographicFrustum(
  camera: THREE.OrthographicCamera,
  width: number,
  height: number,
) {
  (camera as R3fOrthographicCamera).manual = true;
  camera.left = -width / 2;
  camera.right = width / 2;
  camera.top = height / 2;
  camera.bottom = -height / 2;
}

/**
 * Fit the orthographic canvas camera to the DOM playfield cutout
 * (#playfield-screen-frame). Chrome is portaled outside R3F — use the stable id,
 * not a ref from the canvas tree.
 */
export function usePlayfieldCamera(
  enabled: boolean,
  getZoom: (playW: number, playH: number) => number,
  bezelInsetPx = BEZEL_INSET_PX,
): void {
  const { camera, gl, size } = useThree();
  const getZoomRef = useRef(getZoom);
  getZoomRef.current = getZoom;

  const syncCamera = useCallback(() => {
    if (!enabled || camera.type !== "OrthographicCamera") return;

    const cam = camera as THREE.OrthographicCamera;
    const frame = getPlayfieldFrame();
    if (!frame) return;

    applyOrthographicFrustum(cam, size.width, size.height);

    const frameRect = frame.getBoundingClientRect();
    const frameW = frameRect.width > 0 ? frameRect.width : frame.offsetWidth;
    const frameH = frameRect.height > 0 ? frameRect.height : frame.offsetHeight;
    const playW = frameW - bezelInsetPx * 2;
    const playH = frameH - bezelInsetPx * 2;
    if (playW <= 0 || playH <= 0) return;

    cam.zoom = getZoomRef.current(playW, playH);

    const canvasRect = gl.domElement.getBoundingClientRect();
    const canvasCx =
      canvasRect.width > 0
        ? canvasRect.left + canvasRect.width / 2
        : canvasRect.left + size.width / 2;
    const canvasCy =
      canvasRect.height > 0
        ? canvasRect.top + canvasRect.height / 2
        : canvasRect.top + size.height / 2;

    // Ancestor visibility:hidden zeros getBoundingClientRect — fall back to
    // centered playfield until layout is measurable (e.g. canvas wrap reveal).
    if (frameRect.width > 0 && frameRect.height > 0) {
      const frameCx = frameRect.left + frameRect.width / 2;
      const frameCy = frameRect.top + frameRect.height / 2;
      cam.position.set(
        (frameCx - canvasCx) / cam.zoom,
        -(frameCy - canvasCy) / cam.zoom,
        10,
      );
    } else {
      cam.position.set(0, 0, 10);
    }

    cam.updateProjectionMatrix();
  }, [bezelInsetPx, camera, enabled, gl, size.height, size.width]);

  useLayoutEffect(() => {
    if (!enabled) return;

    syncCamera();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", syncCamera);
    vv?.addEventListener("scroll", syncCamera);
    return () => {
      vv?.removeEventListener("resize", syncCamera);
      vv?.removeEventListener("scroll", syncCamera);
    };
  }, [enabled, syncCamera]);

  useFrame(() => {
    if (enabled) syncCamera();
  });
}
