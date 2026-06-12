import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Group, Vector3 } from "three";
import { playSound } from "../../core/game/soundEffects";
import { TermiteBug } from "../../core/game/types";
import { useGameStore } from "../../core/game/useGameStore";

type SingleBugProps = {
  bug: TermiteBug;
};

function SingleBug({ bug }: SingleBugProps) {
  const groupRef = useRef<Group>(null);
  const { scene } = useThree();
  const damagePart = useGameStore((state) => state.damagePart);
  const removeTermite = useGameStore((state) => state.removeTermite);
  const currentPos = useRef(new Vector3(...bug.position));

  // Life timer to prevent infinite stuck bugs
  const spawnTime = useRef(performance.now());

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Remove if alive for more than 5 seconds
    if (performance.now() - spawnTime.current > 5000) {
      removeTermite(bug.id);
      return;
    }

    const targetObj = scene.getObjectByName(bug.targetPartId);
    const targetPos = new Vector3();

    if (targetObj) {
      targetObj.getWorldPosition(targetPos);
    } else {
      // Default fallback near torso height
      targetPos.set(0, 1.8, 0);
    }

    const dir = targetPos.clone().sub(currentPos.current);
    const dist = dir.length();

    if (dist < 0.25) {
      // Reached the target part!
      damagePart(
        bug.targetPartId,
        0.08,
        [0, 0.2, -0.4],
        2.5,
        [targetPos.x, targetPos.y, targetPos.z]
      );
      playSound("gnaw");
      removeTermite(bug.id);
    } else {
      dir.normalize();
      
      // Calculate crawling wiggle path
      const wiggleX = Math.sin(state.clock.getElapsedTime() * 26 + bug.seed) * 0.16;
      const wiggleZ = Math.cos(state.clock.getElapsedTime() * 26 + bug.seed) * 0.16;
      
      // Apply direction with custom speed scale
      currentPos.current.x += (dir.x + wiggleX) * delta * bug.speed * 1.8;
      currentPos.current.y += dir.y * delta * bug.speed * 1.8;
      currentPos.current.z += (dir.z + wiggleZ) * delta * bug.speed * 1.8;

      groupRef.current.position.copy(currentPos.current);

      // Rotate bug to face its target direction
      const angle = Math.atan2(dir.x, dir.z);
      groupRef.current.rotation.y = angle + Math.sin(state.clock.getElapsedTime() * 26 + bug.seed) * 0.25;
    }
  });

  return (
    <group ref={groupRef} position={bug.position} scale={0.78}>
      {/* Termite Head */}
      <mesh position={[0, 0.03, 0.08]} castShadow>
        <boxGeometry args={[0.07, 0.06, 0.07]} />
        <meshStandardMaterial color="#5c3621" flatShading roughness={0.88} />
      </mesh>
      {/* Termite Eyes */}
      <mesh position={[-0.024, 0.046, 0.11]} scale={0.015}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#fff0d0" />
      </mesh>
      <mesh position={[0.024, 0.046, 0.11]} scale={0.015}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#fff0d0" />
      </mesh>
      {/* Antennae */}
      <mesh position={[-0.046, 0.066, 0.15]} rotation={[0.18, 0.28, 0.45]}>
        <boxGeometry args={[0.012, 0.012, 0.09]} />
        <meshBasicMaterial color="#2c1a12" />
      </mesh>
      <mesh position={[0.046, 0.066, 0.15]} rotation={[0.18, -0.28, -0.45]}>
        <boxGeometry args={[0.012, 0.012, 0.09]} />
        <meshBasicMaterial color="#2c1a12" />
      </mesh>
      {/* Termite Body */}
      <mesh position={[0, 0.02, -0.02]} castShadow>
        <boxGeometry args={[0.08, 0.05, 0.13]} />
        <meshStandardMaterial color="#8b5a2b" flatShading roughness={0.82} />
      </mesh>
      {/* Termite Abdomen */}
      <mesh position={[0, 0.035, -0.12]} castShadow>
        <boxGeometry args={[0.09, 0.07, 0.11]} />
        <meshStandardMaterial color="#a06a38" flatShading roughness={0.78} />
      </mesh>
      {/* Legs */}
      {[-0.05, 0, 0.05].map((z, index) => (
        <group key={z}>
          <mesh position={[-0.065, 0.005, z]} rotation={[0, 0, 0.55 + index * 0.12]}>
            <boxGeometry args={[0.08, 0.012, 0.012]} />
            <meshBasicMaterial color="#2c1a12" />
          </mesh>
          <mesh position={[0.065, 0.005, z]} rotation={[0, 0, -0.55 - index * 0.12]}>
            <boxGeometry args={[0.08, 0.012, 0.012]} />
            <meshBasicMaterial color="#2c1a12" />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.18, 0.03, -0.18]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[0.11, 0.03, 0.03]} />
        <meshBasicMaterial color="#fff2d4" transparent opacity={0.56} />
      </mesh>
      <mesh position={[-0.24, 0.05, -0.08]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.08, 0.025, 0.025]} />
        <meshBasicMaterial color="#fff2d4" transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

export function TermiteBugGroup() {
  const termites = useGameStore((state) => state.termites);

  return (
    <>
      {termites.map((bug) => (
        <SingleBug key={bug.id} bug={bug} />
      ))}
    </>
  );
}
