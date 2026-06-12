import { Edges, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CollisionEnterPayload, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { useEffect, useRef } from "react";
import { Group } from "three";
import { weaponData } from "../../data/weapons";
import { HammerShot } from "../../core/game/types";
import { useGameStore } from "../../core/game/useGameStore";
import { handleProjectileCollision } from "../../core/weapons/projectileHits";

type HammerProjectileProps = {
  hammer: HammerShot;
};

export function HammerProjectile({ hammer }: HammerProjectileProps) {
  const texture = useTexture(weaponData.punch.projectileImage!);
  const rigidBody = useRef<RapierRigidBody>(null);
  const model = useRef<Group>(null);
  const removeHammer = useGameStore((state) => state.removeHammer);

  useFrame((_, delta) => {
    if (model.current) {
      model.current.rotation.z -= delta * 11;
    }
  });

  useEffect(() => {
    rigidBody.current?.setLinvel(
      {
        x: hammer.velocity[0],
        y: hammer.velocity[1] + 3.2,
        z: hammer.velocity[2],
      },
      true,
    );
    rigidBody.current?.setAngvel({ x: 0, y: 0, z: -8 }, true);

    const timeout = window.setTimeout(() => removeHammer(hammer.id), 2800);
    return () => window.clearTimeout(timeout);
  }, [hammer.id, hammer.velocity, removeHammer]);

  const handleCollision = (payload: CollisionEnterPayload) => {
    handleProjectileCollision(payload, "hammer", hammer.id);
    removeHammer(hammer.id);
  };

  return (
    <RigidBody
      ref={rigidBody}
      colliders="cuboid"
      position={hammer.position}
      restitution={0.32}
      friction={0.62}
      linearDamping={0.04}
      angularDamping={0.12}
      userData={{ type: "projectile", kind: "hammer", projectileId: hammer.id }}
      onCollisionEnter={handleCollision}
    >
      <group ref={model}>
        <mesh>
          <planeGeometry args={[1.3, 0.52]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} />
        </mesh>
        <mesh visible={false}>
          <boxGeometry args={[0.82, 0.32, 0.24]} />
          <meshStandardMaterial color="#d9d9d9" />
          <Edges color="#111827" />
        </mesh>
      </group>
    </RigidBody>
  );
}
