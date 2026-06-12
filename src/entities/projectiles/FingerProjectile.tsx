import { Edges } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CollisionEnterPayload, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { useEffect, useRef } from "react";
import { Group } from "three";
import { handleProjectileCollision } from "../../core/weapons/projectileHits";
import { FingerShot } from "../../core/game/types";
import { useGameStore } from "../../core/game/useGameStore";

type FingerProjectileProps = {
  finger: FingerShot;
};

function FingerBlock({
  position,
  size,
  color = "#f1b58d",
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
}) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} flatShading roughness={0.72} />
      <Edges color="#221a17" threshold={12} scale={1.01} />
    </mesh>
  );
}

export function FingerProjectile({ finger }: FingerProjectileProps) {
  const rigidBody = useRef<RapierRigidBody>(null);
  const model = useRef<Group>(null);
  const spawnTime = useRef(performance.now());
  const removeFinger = useGameStore((state) => state.removeFinger);
  const angle = Math.atan2(finger.velocity[1], finger.velocity[0]);

  useFrame(() => {
    if (!model.current) {
      return;
    }

    const grow = Math.min(1, (performance.now() - spawnTime.current) / 110);
    const scale = 0.24 + grow * 0.66;
    model.current.scale.setScalar(scale);
  });

  useEffect(() => {
    rigidBody.current?.setLinvel(
      {
        x: finger.velocity[0],
        y: finger.velocity[1],
        z: finger.velocity[2],
      },
      true,
    );
    rigidBody.current?.setAngvel({ x: 0, y: 0, z: -5 }, true);

    const timeout = window.setTimeout(() => removeFinger(finger.id), 2400);
    return () => window.clearTimeout(timeout);
  }, [finger.id, finger.velocity, removeFinger]);

  const handleCollision = (payload: CollisionEnterPayload) => {
    handleProjectileCollision(payload, "finger", finger.id);
  };

  return (
    <RigidBody
      ref={rigidBody}
      colliders="cuboid"
      position={finger.position}
      restitution={0.22}
      friction={0.46}
      linearDamping={0.02}
      angularDamping={0.35}
      userData={{ type: "projectile", kind: "finger", projectileId: finger.id }}
      onCollisionEnter={handleCollision}
    >
      <group ref={model} rotation={[0, 0, angle]} scale={0.24}>
        <FingerBlock position={[0, 0, 0]} size={[0.48, 0.32, 0.32]} />
        <FingerBlock position={[0.5, 0.02, 0]} size={[0.54, 0.24, 0.24]} />
        <FingerBlock position={[0.96, 0.02, 0]} size={[0.42, 0.2, 0.22]} />
        <FingerBlock position={[0.34, 0.31, 0]} size={[0.18, 0.42, 0.18]} />
        <FingerBlock position={[0.1, -0.3, 0]} size={[0.18, 0.36, 0.18]} />
        <FingerBlock position={[-0.18, -0.1, 0]} size={[0.2, 0.34, 0.2]} />
        <FingerBlock position={[-0.44, 0.04, 0]} size={[0.28, 0.28, 0.26]} color="#e9a77d" />
      </group>
    </RigidBody>
  );
}
