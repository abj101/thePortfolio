import { Html } from "@react-three/drei";

import { Suspense } from "react";

import { DEBUG_MODE } from "../../debugMode";
import type { MemorySceneProps } from "../../stack/types";

import { SmashOverlay } from "./SmashOverlay";

import { preloadSmashSprites, SpriteFighter } from "./SpriteFighter";

import { StageCamera } from "./StageCamera";

import { LedgeHitboxDebug } from "./LedgeHitboxDebug";

import { StageMesh } from "./StageMesh";

import { useSmashGame } from "./useSmashGame";



preloadSmashSprites();



export default function Smash({

  onComplete,

  soundEnabled: _soundEnabled,

  onToggleSound: _onToggleSound,

  paused,

  displayed,

  completing,

}: MemorySceneProps) {

  const game = useSmashGame({ displayed, paused, completing, onComplete });



  if (!displayed) return null;



  return (

    <>

      <StageCamera />

      {game.showPlayfield ? (

        <Suspense fallback={null}>

          <StageMesh />

          {DEBUG_MODE ? (
            <LedgeHitboxDebug
              player={{
                posRef: game.playerPosRef,
                clipIdRef: game.playerClipIdRef,
                frameIndexRef: game.playerFrameRef,
                facingRef: game.playerSpriteFacingRef,
                attackingRef: game.playerAttackingRef,
              }}
              cpu={{
                posRef: game.cpuPosRef,
                clipIdRef: game.cpuClipIdRef,
                frameIndexRef: game.cpuFrameRef,
                facingRef: game.cpuSpriteFacingRef,
                attackingRef: game.cpuAttackingRef,
              }}
            />
          ) : null}

          <SpriteFighter

            groupRef={game.playerGroupRef}

            clipIdRef={game.playerClipIdRef}

            frameIndexRef={game.playerFrameRef}

          />

          <SpriteFighter

            groupRef={game.cpuGroupRef}

            clipIdRef={game.cpuClipIdRef}

            frameIndexRef={game.cpuFrameRef}

          />

        </Suspense>

      ) : null}



      <Html fullscreen style={{ pointerEvents: "none" }}>

        <SmashOverlay

          introDone={game.introDone}

          showPlayfield={game.showPlayfield}

          reducedMotionBlink={game.reducedMotionBlink}

          displayPlayerPercent={game.displayPlayerPercent}

          displayCpuPercent={game.displayCpuPercent}

          displayPlayerStocks={game.displayPlayerStocks}

          displayCpuStocks={game.displayCpuStocks}

          showKo={game.showKo}

          koFadeMs={game.koFadeMs}

        />

      </Html>

    </>

  );

}

