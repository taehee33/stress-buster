import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Group, Mesh } from "three";
import { useGameStore } from "../../core/game/useGameStore";
import { VfxEvent } from "../../core/game/types";

const SHOCKWAVE_MS = 420;
const DUST_MS = 620;

function ShockwaveRing({ event }: { event: VfxEvent }) {
  const mesh = useRef<Mesh>(null);

  useFrame(() => {
    if (!mesh.current) {
      return;
    }

    const elapsed = performance.now() - event.createdAt;
    const progress = Math.min(1, elapsed / SHOCKWAVE_MS);
    const scale = 0.35 + progress * 1.45;
    mesh.current.scale.set(scale, scale, scale);
    const material = mesh.current.material;
    if ("opacity" in material) {
      material.opacity = 0.55 * (1 - progress);
    }
  });

  return (
    <mesh ref={mesh} position={event.position} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.18, 0.34, 28]} />
      <meshBasicMaterial color="#fff4c8" transparent opacity={0.55} depthWrite={false} />
    </mesh>
  );
}

function DustBurst({ event }: { event: VfxEvent }) {
  const group = useRef<Group>(null);
  const offsets = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => [
        Math.sin(index * 1.7) * 0.22,
        Math.cos(index * 2.1) * 0.12 + 0.08,
        Math.cos(index * 1.3) * 0.2,
      ] as [number, number, number]),
    [],
  );

  useFrame(() => {
    if (!group.current) {
      return;
    }

    const elapsed = performance.now() - event.createdAt;
    const progress = Math.min(1, elapsed / DUST_MS);
    group.current.children.forEach((child, index) => {
      const offset = offsets[index];
      child.position.set(
        offset[0] * (0.4 + progress * 1.4),
        offset[1] + progress * 0.55,
        offset[2] * (0.4 + progress * 1.2),
      );
      const mesh = child as Mesh;
      const material = mesh.material;
      if ("opacity" in material) {
        material.opacity = 0.75 * (1 - progress);
      }
    });
  });

  return (
    <group ref={group} position={event.position}>
      {offsets.map((offset, index) => (
        <mesh key={index} position={offset}>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshStandardMaterial
            color={index % 2 ? "#e8dfd0" : "#cdbfb0"}
            transparent
            opacity={0.75}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

export function CombatVfx() {
  const vfx = useGameStore((state) => state.vfx);
  const pruneVfx = useGameStore((state) => state.pruneVfx);

  useFrame(() => {
    const cutoff = performance.now() - DUST_MS;
    pruneVfx(cutoff);
  });

  return (
    <>
      {vfx.map((event) =>
        event.kind === "shockwave" ? (
          <ShockwaveRing key={event.id} event={event} />
        ) : event.kind === "dust" ? (
          <DustBurst key={event.id} event={event} />
        ) : null,
      )}
    </>
  );
}
