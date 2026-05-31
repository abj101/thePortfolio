import { useFrame } from "@react-three/fiber";

import { useRef, type RefObject } from "react";

import type { Mesh } from "three";

import { hurtboxAt, type HurtboxRole } from "./aabb";

import { isAttackClipId } from "./attackCombo";

import { attackHitboxAt, attackHitFrame } from "./attackHitboxes";

import type { ClipId } from "./characterClips";

import {

  fighterLedgeCornerHitboxes,

  stageLedgeHitboxes,

  type Hitbox,

} from "./ledgeHitboxes";

import { groundCheckHitboxAt } from "./stagePhysics";

import { stageColliderHitboxes } from "./stageColliders";

import type { Vec2 } from "./types";



const Z_LEDGE = 0.12;

const Z_STAGE_FILL = 0.14;

const Z_STAGE_WIRE = 0.15;

const Z_FIGHTER = 0.17;



const STAGE_COLLIDER_COLORS = ["#3b82f6", "#2563eb", "#60a5fa", "#93c5fd"] as const;



function syncHitboxMesh(mesh: Mesh | null, box: Hitbox, z: number) {

  if (!mesh) return;

  mesh.position.set(box.x, box.y, z);

  mesh.scale.set(box.w, box.h, 0.02);

}



type FighterDebugRefs = {

  posRef: RefObject<Vec2>;

  clipIdRef: RefObject<ClipId>;

  frameIndexRef: RefObject<number>;

  facingRef: RefObject<number>;

  attackingRef: RefObject<boolean>;

};



type LedgeHitboxDebugProps = {

  player: FighterDebugRefs;

  cpu: FighterDebugRefs;

};



function fighterPose(refs: FighterDebugRefs) {

  return {

    clipId: refs.clipIdRef.current,

    frameIndex: refs.frameIndexRef.current,

    facing: refs.facingRef.current,

  };

}



function syncFighterCombatHitboxes(

  refs: FighterDebugRefs,

  role: HurtboxRole,

  hurtMesh: Mesh | null,

  groundMesh: Mesh | null,

  attackMesh: Mesh | null,

) {

  const pos = refs.posRef.current;

  const pose = fighterPose(refs);



  syncHitboxMesh(hurtMesh, hurtboxAt(pos, role), Z_FIGHTER);

  syncHitboxMesh(groundMesh, groundCheckHitboxAt(pos, role), Z_FIGHTER + 0.01);



  if (!attackMesh) return;

  const showAttack =

    refs.attackingRef.current && isAttackClipId(pose.clipId);

  attackMesh.visible = showAttack;

  if (!showAttack) return;



  const frame = attackHitFrame(pose.clipId, pose.frameIndex, refs.attackingRef.current);

  const hit = attackHitboxAt(pos, pose.facing, frame, pose.clipId);

  if (!hit) {

    attackMesh.visible = false;

    return;

  }

  syncHitboxMesh(attackMesh, hit, Z_FIGHTER);

}



export function LedgeHitboxDebug({ player, cpu }: LedgeHitboxDebugProps) {

  const stageColliderRefs = [

    useRef<Mesh>(null),

    useRef<Mesh>(null),

    useRef<Mesh>(null),

    useRef<Mesh>(null),

  ];

  const stageLeftRef = useRef<Mesh>(null);

  const stageRightRef = useRef<Mesh>(null);

  const playerLeftRef = useRef<Mesh>(null);

  const playerRightRef = useRef<Mesh>(null);

  const playerHurtRef = useRef<Mesh>(null);

  const playerGroundRef = useRef<Mesh>(null);

  const playerAttackRef = useRef<Mesh>(null);

  const cpuLeftRef = useRef<Mesh>(null);

  const cpuRightRef = useRef<Mesh>(null);

  const cpuHurtRef = useRef<Mesh>(null);

  const cpuGroundRef = useRef<Mesh>(null);

  const cpuAttackRef = useRef<Mesh>(null);



  useFrame(() => {

    const colliders = stageColliderHitboxes();

    for (let i = 0; i < colliders.length; i++) {

      syncHitboxMesh(

        stageColliderRefs[i].current,

        colliders[i],

        i < 2 ? Z_STAGE_FILL : Z_STAGE_WIRE,

      );

    }



    const stage = stageLedgeHitboxes();

    syncHitboxMesh(stageLeftRef.current, stage.left, Z_LEDGE);

    syncHitboxMesh(stageRightRef.current, stage.right, Z_LEDGE);



    const playerBoxes = fighterLedgeCornerHitboxes(player.posRef.current);

    syncHitboxMesh(playerLeftRef.current, playerBoxes.left, Z_LEDGE);

    syncHitboxMesh(playerRightRef.current, playerBoxes.right, Z_LEDGE);



    syncFighterCombatHitboxes(

      player,

      "player",

      playerHurtRef.current,

      playerGroundRef.current,

      playerAttackRef.current,

    );



    const cpuBoxes = fighterLedgeCornerHitboxes(cpu.posRef.current);

    syncHitboxMesh(cpuLeftRef.current, cpuBoxes.left, Z_LEDGE);

    syncHitboxMesh(cpuRightRef.current, cpuBoxes.right, Z_LEDGE);

    syncFighterCombatHitboxes(

      cpu,

      "cpu",

      cpuHurtRef.current,

      cpuGroundRef.current,

      cpuAttackRef.current,

    );

  });



  return (

    <group>

      {stageColliderRefs.map((ref, i) => (

        <HitboxMesh

          key={STAGE_COLLIDER_COLORS[i]}

          ref={ref}

          color={STAGE_COLLIDER_COLORS[i]}

          filled={i < 2}

          depthTest={false}

        />

      ))}

      <HitboxMesh ref={stageLeftRef} color="#22d3ee" />

      <HitboxMesh ref={stageRightRef} color="#22d3ee" />

      <HitboxMesh ref={playerLeftRef} color="#facc15" />

      <HitboxMesh ref={playerRightRef} color="#facc15" />

      <HitboxMesh ref={playerHurtRef} color="#4ade80" depthTest={false} />

      <HitboxMesh ref={playerGroundRef} color="#a855f7" depthTest={false} />

      <HitboxMesh ref={playerAttackRef} color="#f87171" depthTest={false} />

      <HitboxMesh ref={cpuLeftRef} color="#fb923c" />

      <HitboxMesh ref={cpuRightRef} color="#fb923c" />

      <HitboxMesh ref={cpuHurtRef} color="#38bdf8" depthTest={false} />

      <HitboxMesh ref={cpuGroundRef} color="#c084fc" depthTest={false} />

      <HitboxMesh ref={cpuAttackRef} color="#f472b6" depthTest={false} />

    </group>

  );

}



function HitboxMesh({

  ref,

  color,

  filled = false,

  depthTest = true,

}: {

  ref: RefObject<Mesh | null>;

  color: string;

  filled?: boolean;

  depthTest?: boolean;

}) {

  return (

    <mesh ref={ref}>

      <boxGeometry args={[1, 1, 1]} />

      <meshBasicMaterial

        color={color}

        wireframe={!filled}

        transparent

        opacity={filled ? 0.28 : 1}

        depthTest={depthTest}

        depthWrite={false}

      />

    </mesh>

  );

}

