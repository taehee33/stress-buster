import { Edges } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { StageId, Vec3 } from "../core/game/types";

type BlockProps = {
  position: Vec3;
  size: Vec3;
  color: string;
  outline?: string;
  rotation?: Vec3;
  name?: string;
};

function Block({ position, size, color, outline = "#5a4b45", rotation, name }: BlockProps) {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position} rotation={rotation}>
      <mesh castShadow receiveShadow name={name}>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} flatShading roughness={0.82} />
        <Edges color={outline} threshold={18} scale={1.002} />
      </mesh>
    </RigidBody>
  );
}

function Poster({ position, color, label = "SCHOOL RULES" }: { position: Vec3; color: string; label?: string }) {
  return (
    <group position={position}>
      <Block position={[0, 0, 0]} size={[0.7, 0.95, 0.05]} color={color} outline="#8b5c49" />
      <mesh position={[0, 0.21, 0.04]}>
        <boxGeometry args={[0.48, 0.05, 0.02]} />
        <meshBasicMaterial color="#3c4c63" />
      </mesh>
      <mesh position={[0, -0.02, 0.04]}>
        <boxGeometry args={[0.42, 0.04, 0.02]} />
        <meshBasicMaterial color="#7d8ba1" />
      </mesh>
      <mesh position={[0, -0.18, 0.04]}>
        <boxGeometry args={[0.42, 0.04, 0.02]} />
        <meshBasicMaterial color="#7d8ba1" />
      </mesh>
      <mesh position={[0, -0.34, 0.04]}>
        <boxGeometry args={[0.42, 0.04, 0.02]} />
        <meshBasicMaterial color="#7d8ba1" />
      </mesh>
    </group>
  );
}

function StageBounds() {
  const colliderProps = {
    friction: 0.85,
    restitution: 0.12,
  };

  return (
    <group>
      <CuboidCollider
        args={[0.12, 2.7, 3.55]}
        position={[-6.25, 2.1, -1.2]}
        {...colliderProps}
      />
      <CuboidCollider
        args={[0.12, 2.7, 3.55]}
        position={[6.25, 2.1, -1.2]}
        {...colliderProps}
      />
      <CuboidCollider
        args={[6.5, 2.7, 0.12]}
        position={[0, 2.1, -4.7]}
        {...colliderProps}
      />
      <CuboidCollider
        args={[6.5, 2.7, 0.12]}
        position={[0, 2.1, 2.3]}
        {...colliderProps}
      />
      <CuboidCollider
        args={[6.5, 0.12, 3.55]}
        position={[0, 4.8, -1.2]}
        {...colliderProps}
      />
      <CuboidCollider
        args={[6.5, 0.12, 3.55]}
        position={[0, -0.35, -1.2]}
        {...colliderProps}
      />
    </group>
  );
}

function OfficeStage() {
  return (
    <group>
      <StageBounds />
      <Block position={[0, -0.08, 0]} size={[13, 0.16, 9]} color="#efd4a5" name="floor" />
      <Block position={[0, 2.15, -4.48]} size={[13, 4.3, 0.18]} color="#f2c7a3" />
      <Block position={[-6.48, 2, 0]} size={[0.18, 4, 9]} color="#c6d9e2" />
      <Block position={[6.48, 2, 0]} size={[0.18, 4, 9]} color="#f6e0bc" />

      <Block position={[-3.7, 0.48, -2.2]} size={[1.9, 0.18, 1.05]} color="#d99759" name="desk" />
      <Block position={[-3.7, 0.93, -2.47]} size={[1.1, 0.72, 0.12]} color="#35404f" name="monitor" />
      <Block position={[-2.95, 0.75, -1.78]} size={[0.22, 0.34, 0.22]} color="#f75f4f" name="coffee cup" />
      <Block position={[3.55, 0.48, -2.15]} size={[1.9, 0.18, 1.05]} color="#d99759" />
      <Block position={[3.55, 0.93, -2.42]} size={[1.1, 0.72, 0.12]} color="#35404f" />
      <Block position={[0, 1.08, -3.2]} size={[0.18, 1.6, 1.9]} color="#9fc7d2" name="partition" />
      <Block position={[-4.5, 1, 1.7]} size={[1.8, 1.8, 0.16]} color="#aed0d8" name="partition" />
      <Block position={[4.5, 1, 1.7]} size={[1.8, 1.8, 0.16]} color="#aed0d8" />
    </group>
  );
}

function ClassroomStage() {
  return (
    <group>
      <StageBounds />
      <Block position={[0, -0.08, 0]} size={[13, 0.16, 9]} color="#f4ca79" name="floor" />
      <Block position={[0, 2.18, -4.48]} size={[13, 4.35, 0.18]} color="#ffd5a8" />
      <Block position={[0, 1.0, -4.36]} size={[13, 0.12, 0.08]} color="#8abed1" outline="#648a9a" />
      <Block position={[0, 0.62, -4.34]} size={[13, 0.76, 0.08]} color="#b8dde8" outline="#7195a3" />
      <Block position={[-6.48, 2, 0]} size={[0.18, 4, 9]} color="#e7b38a" />
      <Block position={[6.48, 2, 0]} size={[0.18, 4, 9]} color="#ffd9a8" />

      <Block position={[0, 2.42, -4.25]} size={[4.9, 1.35, 0.12]} color="#37765a" name="blackboard" />
      <Block position={[0, 1.68, -4.16]} size={[5.1, 0.13, 0.16]} color="#b8753e" outline="#75452b" />
      <Block position={[-0.62, 1.8, -4.04]} size={[0.45, 0.08, 0.08]} color="#f7e8b5" outline="#b98d63" />
      <Block position={[0.12, 1.8, -4.04]} size={[0.46, 0.08, 0.08]} color="#f0b863" outline="#9a6b38" />
      <Block position={[-1.55, 2.43, -4.04]} size={[1.1, 0.62, 0.08]} color="#9bc9a1" outline="#5c825d" />

      {[-4.2, -1.9, 2.55, 4.55].map((x, index) => (
        <group key={x}>
          <Block
            position={[x, 0.47, index % 2 ? -1.92 : -2.5]}
            size={[1.45, 0.18, 0.84]}
            color="#e4a85a"
            outline="#8c6040"
            name="student desk"
          />
          <Block
            position={[x, 0.23, index % 2 ? -1.5 : -2.08]}
            size={[0.12, 0.5, 0.12]}
            color="#8f6b58"
            outline="#5a443a"
          />
          <Block
            position={[x + 0.58, 0.23, index % 2 ? -1.5 : -2.08]}
            size={[0.12, 0.5, 0.12]}
            color="#8f6b58"
            outline="#5a443a"
          />
        </group>
      ))}

      {[-3.9, 3.85].map((x) => (
        <group key={x}>
          <Block position={[x, 0.53, -0.82]} size={[0.88, 0.17, 0.72]} color="#e3a35a" name="chair" />
          <Block position={[x, 0.98, -0.96]} size={[0.88, 0.86, 0.13]} color="#cf774a" />
        </group>
      ))}

      <Block position={[-4.95, 2.5, -4.21]} size={[1.55, 1.08, 0.1]} color="#9ed2ea" name="window" />
      <Block position={[4.95, 2.5, -4.21]} size={[1.55, 1.08, 0.1]} color="#fff1c4" />
      <Block position={[-4.95, 2.5, -4.12]} size={[0.08, 1.14, 0.1]} color="#b66f48" />
      <Block position={[4.95, 2.5, -4.12]} size={[0.08, 1.14, 0.1]} color="#b66f48" />
      <Block position={[-4.95, 2.5, -4.1]} size={[1.62, 0.08, 0.1]} color="#b66f48" />
      <Block position={[4.95, 2.5, -4.1]} size={[1.62, 0.08, 0.1]} color="#b66f48" />

      <Block position={[-5.8, 1.65, -4.18]} size={[0.84, 2.0, 0.14]} color="#bd7b54" outline="#71452f" name="door" />
      <Poster position={[-5.75, 1.78, -4.02]} color="#f9f0d8" />

      <Block position={[-3.8, 3.78, -3.35]} size={[1.38, 0.11, 0.16]} color="#fff7dd" outline="#a28a72" name="ceiling light" />
      <Block position={[0, 3.88, -3.35]} size={[1.38, 0.11, 0.16]} color="#fff7dd" outline="#a28a72" />
      <Block position={[3.8, 3.78, -3.35]} size={[1.38, 0.11, 0.16]} color="#fff7dd" outline="#a28a72" />

      <Block position={[-4.55, 0.18, 0.72]} size={[0.92, 0.22, 0.72]} color="#7bc07a" outline="#4c7d53" />
      <Block position={[-4.62, 0.46, 0.74]} size={[0.95, 0.22, 0.72]} color="#6ba6d8" outline="#496a8a" />
      <Block position={[-4.72, 0.74, 0.74]} size={[0.95, 0.22, 0.72]} color="#ef6758" outline="#8e473c" />
      <Block position={[-4.84, 1.02, 0.74]} size={[0.95, 0.22, 0.72]} color="#e4bf5e" outline="#8c7440" />

      <Block position={[3.2, 0.025, 0.2]} size={[2.5, 0.05, 2.3]} color="#ffe4a6" outline="#e7be71" />
    </group>
  );
}

export function StageEnvironment({ stage }: { stage: StageId }) {
  return stage === "office" ? <OfficeStage /> : <ClassroomStage />;
}
