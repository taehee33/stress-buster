import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CollisionEnterPayload, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo, useRef } from "react";
import { Group } from "three";
import { weaponData } from "../../data/weapons";
import { RocketShot } from "../../core/game/types";
import { useGameStore } from "../../core/game/useGameStore";
import { handleProjectileCollision } from "../../core/weapons/projectileHits";

type RocketProjectileProps = {
  rocket: RocketShot;
};

export function RocketProjectile({ rocket }: RocketProjectileProps) {
  const texture = useTexture(weaponData.rpg.projectileImage!);
  const rigidBody = useRef<RapierRigidBody>(null);
  const model = useRef<Group>(null);
  const removeRocket = useGameStore((state) => state.removeRocket);
  const angle = useMemo(
    () => Math.atan2(rocket.velocity[1], rocket.velocity[0]),
    [rocket.velocity],
  );

  useFrame((state) => {
    if (model.current) {
      model.current.rotation.z = angle + Math.sin(state.clock.elapsedTime * 18) * 0.04;
    }
  });

  useEffect(() => {
    rigidBody.current?.setLinvel(
      {
        x: rocket.velocity[0],
        y: rocket.velocity[1],
        z: rocket.velocity[2],
      },
      true,
    );

    const timeout = window.setTimeout(() => removeRocket(rocket.id), 3600);
    return () => window.clearTimeout(timeout);
  }, [removeRocket, rocket.id, rocket.velocity]);

  const handleCollision = (payload: CollisionEnterPayload) => {
    handleProjectileCollision(payload, "rocket", rocket.id);
    removeRocket(rocket.id);
  };

  return (
    <RigidBody
      ref={rigidBody}
      colliders="cuboid"
      position={rocket.position}
      gravityScale={0}
      restitution={0.12}
      friction={0.34}
      linearDamping={0.01}
      angularDamping={0.45}
      userData={{ type: "projectile", kind: "rocket", projectileId: rocket.id }}
      onCollisionEnter={handleCollision}
    >
      <group ref={model} rotation={[0, 0, angle]}>
        <mesh>
          <planeGeometry args={[1.55, 0.56]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} />
        </mesh>
        <mesh position={[-0.68, 0, 0.01]}>
          <planeGeometry args={[0.55, 0.38]} />
          <meshBasicMaterial color="#ff9d39" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      </group>
    </RigidBody>
  );
}
