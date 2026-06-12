import { useFrame } from "@react-three/fiber";
import { CollisionEnterPayload, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { useEffect, useRef } from "react";
import { Group } from "three";
import { Edges } from "@react-three/drei";
import { handleProjectileCollision } from "../../core/weapons/projectileHits";
import { ChairShot } from "../../core/game/types";
import { useGameStore } from "../../core/game/useGameStore";

type ChairProjectileProps = {
  chair: ChairShot;
};

export function ChairProjectile({ chair }: ChairProjectileProps) {
  const rigidBody = useRef<RapierRigidBody>(null);
  const model = useRef<Group>(null);
  const spawnTime = useRef(performance.now());
  const removeChair = useGameStore((state) => state.removeChair);

  useFrame(() => {
    if (!model.current) {
      return;
    }

    const grow = Math.min(1, (performance.now() - spawnTime.current) / 125);
    const scale = 0.52 + grow * 0.48;
    model.current.scale.setScalar(scale);
  });

  useEffect(() => {
    rigidBody.current?.setLinvel(
      {
        x: chair.velocity[0],
        y: chair.velocity[1],
        z: chair.velocity[2],
      },
      true,
    );
    rigidBody.current?.setAngvel({ x: 7, y: -5, z: 4 }, true);

    const timeout = window.setTimeout(() => removeChair(chair.id), 5500);
    return () => window.clearTimeout(timeout);
  }, [chair.id, chair.velocity, removeChair]);

  const handleCollision = (payload: CollisionEnterPayload) => {
    handleProjectileCollision(payload, "chair", chair.id);
  };

  return (
    <RigidBody
      ref={rigidBody}
      colliders="cuboid"
      position={chair.position}
      restitution={0.36}
      friction={0.64}
      linearDamping={0.08}
      angularDamping={0.18}
      userData={{ type: "projectile", kind: "chair", projectileId: chair.id }}
      onCollisionEnter={handleCollision}
    >
      <group ref={model} scale={0.52}>
        <mesh position={[-0.62, 0.08, 0]} rotation={[0, 0, -0.2]}>
          <boxGeometry args={[0.42, 0.05, 0.05]} />
          <meshBasicMaterial color="#ffe0a3" transparent opacity={0.7} />
        </mesh>
        <mesh position={[-0.72, -0.12, 0]} rotation={[0, 0, 0.28]}>
          <boxGeometry args={[0.34, 0.045, 0.045]} />
          <meshBasicMaterial color="#ffd55f" transparent opacity={0.62} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.72, 0.14, 0.68]} />
          <meshStandardMaterial color="#f0a03c" flatShading roughness={0.68} />
          <Edges color="#111827" threshold={10} scale={1.01} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.42, -0.28]}>
          <boxGeometry args={[0.72, 0.72, 0.12]} />
          <meshStandardMaterial color="#e06d45" flatShading roughness={0.72} />
          <Edges color="#111827" threshold={10} scale={1.01} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.42, -0.36]}>
          <boxGeometry args={[0.5, 0.38, 0.06]} />
          <meshStandardMaterial color="#f6c06e" flatShading roughness={0.72} />
          <Edges color="#111827" threshold={10} scale={1.01} />
        </mesh>
        {[-1, 1].map((x) =>
          [-1, 1].map((z) => (
            <mesh
              key={`${x}-${z}`}
              castShadow
              receiveShadow
              position={[x * 0.25, -0.34, z * 0.22]}
            >
              <boxGeometry args={[0.08, 0.62, 0.08]} />
              <meshStandardMaterial color="#7f5b45" flatShading />
              <Edges color="#111827" threshold={10} scale={1.01} />
            </mesh>
          )),
        )}
      </group>
    </RigidBody>
  );
}
