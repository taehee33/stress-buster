import { ContactShadows } from "@react-three/drei";
import { Canvas, ThreeEvent, useThree } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Suspense, useEffect } from "react";
import { Color } from "three";
import { useKeyboardControls } from "./core/game/useKeyboardControls";
import { useGameStore } from "./core/game/useGameStore";
import { useWeaponActions } from "./core/weapons/useWeaponActions";
import { Mannequin } from "./entities/destructible/Mannequin";
import { ChairProjectile } from "./entities/projectiles/ChairProjectile";
import { FingerProjectile } from "./entities/projectiles/FingerProjectile";
import { HammerProjectile } from "./entities/projectiles/HammerProjectile";
import { RocketProjectile } from "./entities/projectiles/RocketProjectile";
import { TermiteBugGroup } from "./entities/projectiles/TermiteBugGroup";
import { CombatVfx } from "./entities/effects/CombatVfx";
import { StageEnvironment } from "./stages/StageEnvironment";
import { Hud } from "./ui/hud/Hud";

function InteractionPlane() {
  const { strikeSpace, continueContinuousFire, stopContinuousFire } = useWeaponActions();

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    strikeSpace(event);
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    continueContinuousFire(event);
  };

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.04, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={stopContinuousFire}
      onPointerLeave={stopContinuousFire}
    >
      <planeGeometry args={[12.8, 8.8]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function GameScene() {
  const stage = useGameStore((state) => state.stage);
  const chairs = useGameStore((state) => state.chairs);
  const hammers = useGameStore((state) => state.hammers);
  const fingers = useGameStore((state) => state.fingers);
  const rockets = useGameStore((state) => state.rockets);
  const cameraOffsetX = useGameStore((state) => state.cameraOffsetX);
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(cameraOffsetX, 2.3, 8.7);
    camera.lookAt(cameraOffsetX, 1.7, -1.8);
    camera.updateProjectionMatrix();
  }, [camera, cameraOffsetX]);

  return (
    <>
      <color attach="background" args={[new Color("#ffe3ad")]} />
      <ambientLight intensity={1.35} />
      <directionalLight
        castShadow
        position={[3.8, 7.4, 5.5]}
        intensity={2.55}
        shadow-mapSize={[2048, 2048]}
      />
      <hemisphereLight args={["#fff5dc", "#f1a15d", 1.55]} />

      <Physics gravity={[0, -9.81, 0]}>
        <StageEnvironment stage={stage} />
        <InteractionPlane />
        <Mannequin />
        {chairs.map((chair) => (
          <ChairProjectile key={chair.id} chair={chair} />
        ))}
        {hammers.map((hammer) => (
          <HammerProjectile key={hammer.id} hammer={hammer} />
        ))}
        {fingers.map((finger) => (
          <FingerProjectile key={finger.id} finger={finger} />
        ))}
        {rockets.map((rocket) => (
          <RocketProjectile key={rocket.id} rocket={rocket} />
        ))}
        <TermiteBugGroup />
        <CombatVfx />
      </Physics>

      <ContactShadows
        position={[0, 0.015, 0]}
        opacity={0.48}
        scale={9}
        blur={2.2}
        far={4}
      />
    </>
  );
}

export default function App() {
  useKeyboardControls();

  return (
    <main className="game-shell">
      <div className="canvas-wrap">
        <Canvas
          shadows
          dpr={
            typeof window === "undefined"
              ? 1
              : [1, Math.min(window.devicePixelRatio, 1.8)]
          }
          orthographic
          camera={{
            position: [0, 2.3, 8.7],
            zoom: 92,
            near: 0.1,
            far: 100,
          }}
          gl={{ antialias: true, alpha: false }}
        >
          <Suspense fallback={null}>
            <GameScene />
          </Suspense>
        </Canvas>
      </div>
      <div className="comic-layer" aria-hidden="true">
        <span className="comic-bubble bubble-left">POW!</span>
        <span className="comic-bubble bubble-top">#@*%</span>
        <span className="comic-burst">CRASH</span>
      </div>
      <Hud />
    </main>
  );
}
