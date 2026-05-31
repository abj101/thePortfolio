import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import type { Group, Mesh, Texture } from "three";
import * as THREE from "three";
import { ALL_CLIP_URLS, CLIPS, textureOffsetX, type ClipId } from "./characterClips";
import { RENDER_ORDER_FIGHTER, SPRITE_FEET_Y, SPRITE_H, SPRITE_W } from "./constants";

function configureTexture(texture: Texture) {
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
}

type SpriteFighterProps = {
  groupRef: RefObject<Group | null>;
  clipIdRef: RefObject<ClipId>;
  frameIndexRef: RefObject<number>;
};

export function preloadSmashSprites() {
  for (const url of ALL_CLIP_URLS) {
    useTexture.preload(url);
  }
}

export function SpriteFighter({
  groupRef,
  clipIdRef,
  frameIndexRef,
}: SpriteFighterProps) {
  const textures = useTexture(ALL_CLIP_URLS);
  const meshRef = useRef<Mesh>(null);

  const textureByUrl = useMemo(() => {
    const map = new Map<string, Texture>();
    ALL_CLIP_URLS.forEach((url, i) => {
      const tex = textures[i];
      configureTexture(tex);
      map.set(url, tex);
    });
    return map;
  }, [textures]);

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        alphaTest: 0.02,
        depthWrite: false,
      }),
    [],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    mesh.material = material;
    mesh.renderOrder = RENDER_ORDER_FIGHTER;
  }, [material]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const clipId = clipIdRef.current;
    const clip = CLIPS[clipId];
    const texture = textureByUrl.get(clip.src);
    if (!texture) return;

    if (material.map !== texture) {
      material.map = texture;
      material.needsUpdate = true;
    }

    texture.repeat.set(1 / clip.sheetFrames, 1);
    const localFrame = Math.min(frameIndexRef.current, clip.playFrames - 1);
    texture.offset.set(textureOffsetX(clipId, localFrame), 0);
  });

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} position={[0, SPRITE_FEET_Y, 0]}>
        <planeGeometry args={[SPRITE_W, SPRITE_H]} />
      </mesh>
    </group>
  );
}
