import { Edges } from "@react-three/drei";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { RapierRigidBody, RigidBody } from "@react-three/rapier";
import { useEffect, useRef, useState } from "react";
import { CanvasTexture, GreaterDepth, Group, LinearFilter } from "three";
import { BodyPartId, getOutfitPalette, Vec3 } from "../../core/game/types";
import { useGameStore } from "../../core/game/useGameStore";
import { useWeaponActions } from "../../core/weapons/useWeaponActions";

function updateFaceCanvas(
  canvas: HTMLCanvasElement,
  imageSrc: string | undefined,
  damage: number,
  onUpdate: () => void
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const drawProceduralFace = () => {
    ctx.clearRect(0, 0, 128, 128);
    if (damage >= 1.45) {
      // Knockout face: X_X eyes and open mouth
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";

      // Left X eye
      ctx.beginPath();
      ctx.moveTo(28, 44); ctx.lineTo(44, 60);
      ctx.moveTo(44, 44); ctx.lineTo(28, 60);
      ctx.stroke();

      // Right X eye
      ctx.beginPath();
      ctx.moveTo(84, 44); ctx.lineTo(100, 60);
      ctx.moveTo(100, 44); ctx.lineTo(84, 60);
      ctx.stroke();

      // Open mouth (circle)
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(64, 76, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (damage > 0) {
      // Pain face: >_< squinting eyes and sweat
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";

      // Left > eye
      ctx.beginPath();
      ctx.moveTo(28, 46); ctx.lineTo(42, 54); ctx.lineTo(28, 62);
      ctx.stroke();

      // Right < eye
      ctx.beginPath();
      ctx.moveTo(100, 46); ctx.lineTo(86, 54); ctx.lineTo(100, 62);
      ctx.stroke();

      // Sad mouth
      ctx.beginPath();
      ctx.arc(64, 88, 16, Math.PI, 0, false);
      ctx.stroke();

      // Sweat drop (blue)
      ctx.fillStyle = "#5dade2";
      ctx.beginPath();
      ctx.moveTo(20, 20);
      ctx.bezierCurveTo(15, 28, 25, 28, 20, 20);
      ctx.arc(20, 27, 4, 0, Math.PI, false);
      ctx.fill();
    } else {
      // Happy smiling face (original)
      ctx.fillStyle = "#ff8b8b";
      ctx.beginPath();
      ctx.arc(28, 64, 10, 0, Math.PI * 2);
      ctx.arc(100, 64, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(38, 52, 9, 0, Math.PI * 2);
      ctx.arc(90, 52, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(64, 60, 24, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.stroke();
    }
    onUpdate();
  };

  if (imageSrc) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => {
      ctx.clearRect(0, 0, 128, 128);
      // Draw uploaded image
      ctx.drawImage(img, 0, 0, 128, 128);

      // Draw overlay based on damage
      if (damage >= 1.45) {
        // Knockout: draw black X_X spiral glasses or big cross marks over eyes
        ctx.strokeStyle = "#d14c45";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        
        // Left eye big X
        ctx.beginPath();
        ctx.moveTo(25, 35); ctx.lineTo(55, 65);
        ctx.moveTo(55, 35); ctx.lineTo(25, 65);
        ctx.stroke();

        // Right eye big X
        ctx.beginPath();
        ctx.moveTo(73, 35); ctx.lineTo(103, 65);
        ctx.moveTo(103, 35); ctx.lineTo(73, 65);
        ctx.stroke();

        // Swirly knockout lines on forehead
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 4;
        ctx.beginPath();
        let angle = 0;
        ctx.moveTo(64, 15);
        for (let i = 0; i < 30; i++) {
          angle = 0.4 * i;
          let r = 2 + 0.6 * i;
          ctx.lineTo(64 + r * Math.cos(angle), 20 + r * Math.sin(angle));
        }
        ctx.stroke();
      } else if (damage > 0) {
        // Pain: draw a cute red plaster (cross band-aid) on cheek/forehead
        ctx.fillStyle = "#ff6b6b";
        ctx.strokeStyle = "#e74c3c";
        ctx.lineWidth = 2.5;

        // Band-aid 1 (slanted)
        ctx.save();
        ctx.translate(92, 82);
        ctx.rotate(0.45);
        ctx.fillRect(-18, -6, 36, 12);
        ctx.strokeRect(-18, -6, 36, 12);
        
        // Band-aid 2 (cross slanted)
        ctx.rotate(-0.9);
        ctx.fillRect(-18, -6, 36, 12);
        ctx.strokeRect(-18, -6, 36, 12);
        ctx.restore();
      }
      onUpdate();
    };
    img.onerror = () => {
      drawProceduralFace();
    };
  } else {
    drawProceduralFace();
  }
}




type BodyPartConfig = {
  id: BodyPartId;
  label: string;
  position: Vec3;
  rotation?: Vec3;
  size: Vec3;
  shape: "box" | "head";
  tone: "skin" | "torso" | "legs";
};

const BODY_PARTS: BodyPartConfig[] = [
  {
    id: "head",
    label: "Head",
    position: [0, 2.9, 0],
    size: [0.5, 0.5, 0.5],
    shape: "head",
    tone: "skin",
  },
  {
    id: "torso",
    label: "Torso",
    position: [0, 1.9, 0],
    size: [0.96, 1.18, 0.5],
    shape: "box",
    tone: "torso",
  },
  {
    id: "leftArm",
    label: "Left Arm",
    position: [-0.88, 2.0, 0],
    rotation: [0, 0, 1.08],
    size: [0.34, 1.12, 0.34],
    shape: "box",
    tone: "skin",
  },
  {
    id: "rightArm",
    label: "Right Arm",
    position: [0.83, 1.93, 0],
    rotation: [0, 0, -0.22],
    size: [0.34, 1.1, 0.34],
    shape: "box",
    tone: "skin",
  },
  {
    id: "leftLeg",
    label: "Left Leg",
    position: [-0.28, 0.74, 0],
    rotation: [0, 0, 0.04],
    size: [0.38, 1.22, 0.36],
    shape: "box",
    tone: "legs",
  },
  {
    id: "rightLeg",
    label: "Right Leg",
    position: [0.28, 0.74, 0],
    rotation: [0, 0, -0.04],
    size: [0.38, 1.22, 0.36],
    shape: "box",
    tone: "legs",
  },
];

const DEBRIS_OFFSETS: Vec3[] = [
  [-0.18, 0.06, 0.12],
  [0.14, -0.03, -0.1],
  [0.08, 0.16, 0.08],
  [-0.1, -0.12, -0.16],
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function createNameTexture(name: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { texture: new CanvasTexture(canvas), scale: [1.4, 0.42, 1] as Vec3 };
  }

  const label = name.trim() || "Mannequin";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = "900 48px Avenir Next, Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const textWidth = Math.min(400, Math.max(150, ctx.measureText(label).width));
  const boxWidth = textWidth + 78;
  const boxHeight = 82;
  const x = (canvas.width - boxWidth) / 2;
  const y = 38;

  ctx.shadowColor = "rgba(17, 24, 39, 0.28)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#111827";
  drawRoundedRect(ctx, x, y + 8, boxWidth, boxHeight, 18);
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.lineWidth = 8;
  ctx.fillStyle = "#fff2d4";
  ctx.strokeStyle = "#111827";
  drawRoundedRect(ctx, x, y, boxWidth, boxHeight, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#172033";
  ctx.fillText(label, canvas.width / 2, y + boxHeight / 2 + 2, boxWidth - 42);

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;

  return {
    texture,
    scale: [Math.max(1.25, boxWidth / 210), 0.48, 1] as Vec3,
  };
}

function CharacterNameLabel() {
  const name = useGameStore((state) => state.character.name);
  const [label, setLabel] = useState<{
    texture: CanvasTexture;
    scale: Vec3;
  } | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const nextLabel = createNameTexture(name);
    setLabel(nextLabel);

    return () => {
      nextLabel.texture.dispose();
    };
  }, [name]);

  if (!label) {
    return null;
  }

  return (
    <sprite position={[0, 3.66, 0.16]} scale={label.scale}>
      <spriteMaterial
        map={label.texture}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </sprite>
  );
}

type BodyPartProps = {
  config: BodyPartConfig;
  onStrike: (partId: BodyPartId, event: ThreeEvent<PointerEvent>) => void;
  onDrag: (partId: BodyPartId, event: ThreeEvent<PointerEvent>) => void;
};

function BodyPart({ config, onStrike, onDrag }: BodyPartProps) {
  const rigidBody = useRef<RapierRigidBody>(null);
  const visual = useRef<Group>(null);
  const shakeStart = useRef(0);
  const damage = useGameStore((state) => state.damage[config.id]);
  const impact = useGameStore((state) => state.impacts[config.id]);
  const shakeToken = useGameStore((state) => state.shakes[config.id]);
  const focusedPartId = useGameStore((state) => state.focusedPartId);
  const setPartWorldX = useGameStore((state) => state.setPartWorldX);
  const character = useGameStore((state) => state.character);
  const isLoose = damage >= 1.45;
  const isDestroyed = damage >= 2.75;
  const palette = getOutfitPalette(character);
  const isFemale = character.gender === "female";
  const isFocused = focusedPartId === config.id;

  const [faceTexture, setFaceTexture] = useState<CanvasTexture | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (config.id !== "head" || typeof window === "undefined") return;

    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const tex = new CanvasTexture(canvas);
    canvasRef.current = canvas;
    setFaceTexture(tex);

    return () => {
      tex.dispose();
    };
  }, [config.id]);

  useEffect(() => {
    if (config.id !== "head" || !canvasRef.current || !faceTexture) return;

    updateFaceCanvas(canvasRef.current, character.faceImage, damage, () => {
      faceTexture.needsUpdate = true;
    });
  }, [character.faceImage, damage, faceTexture, config.id]);

  const baseColor =
    config.tone === "skin"
      ? palette.skin
      : config.tone === "torso"
      ? palette.torso
      : palette.legs;
  const tint = isDestroyed ? "#f3c15f" : damage > 1.1 ? "#f0ce88" : baseColor;


  useEffect(() => {
    if (!impact || !rigidBody.current || !isLoose) {
      return;
    }

    rigidBody.current.wakeUp();
    rigidBody.current.applyImpulse(
      {
        x: impact.direction[0] * impact.force,
        y: Math.max(1.5, Math.abs(impact.direction[1]) * impact.force + 2),
        z: impact.direction[2] * impact.force,
      },
      true,
    );
    rigidBody.current.applyTorqueImpulse(
      {
        x: impact.force * 0.7,
        y: impact.force * 0.35,
        z: -impact.force * 0.55,
      },
      true,
    );
  }, [impact, isLoose]);

  useEffect(() => {
    if (shakeToken) {
      shakeStart.current = shakeToken;
    }
  }, [shakeToken]);

  useFrame(() => {
    if (rigidBody.current) {
      setPartWorldX(config.id, rigidBody.current.translation().x);
    }

    if (!visual.current || !shakeStart.current) {
      return;
    }

    const elapsed = performance.now() - shakeStart.current;
    if (elapsed > 280) {
      visual.current.position.set(0, 0, 0);
      return;
    }

    const strength = 1 - elapsed / 280;
    const wobble = Math.sin(elapsed * 0.06) * 0.07 * strength;
    visual.current.position.set(wobble, Math.abs(wobble) * 0.35, wobble * 0.5);
  });

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    onStrike(config.id, event);
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    onDrag(config.id, event);
  };

  return (
    <RigidBody
      ref={rigidBody}
      type={isLoose ? "dynamic" : "fixed"}
      colliders="cuboid"
      position={config.position}
      rotation={config.rotation}
      linearDamping={0.8}
      angularDamping={0.7}
      restitution={0.28}
      friction={0.78}
      userData={{ type: "bodyPart", bodyPartId: config.id }}
      name={config.id}
    >
      <group ref={visual}>
        <mesh
          castShadow
          receiveShadow
          name={config.label}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          scale={isDestroyed ? 0.68 : 1}
        >
          {config.shape === "head" ? (
            <icosahedronGeometry args={[config.size[0], 0]} />
          ) : (
            <boxGeometry args={config.size} />
          )}
          <meshStandardMaterial
            color={tint}
            emissive={isFocused ? "#ff5a3d" : "#000000"}
            emissiveIntensity={isFocused ? 0.38 : 0}
            flatShading
            roughness={0.72}
            metalness={0.02}
            transparent
            opacity={isDestroyed ? 0.78 : 1}
          />
          <Edges
            color={isFocused ? "#ff5a3d" : damage > 0.7 ? "#735f4b" : "#8d97a3"}
            threshold={isFocused ? 4 : 12}
            scale={isFocused ? 1.055 : 1.004}
          />
        </mesh>
        <mesh
          renderOrder={24}
          raycast={() => null}
          scale={isDestroyed ? 0.68 : 1}
        >
          {config.shape === "head" ? (
            <icosahedronGeometry args={[config.size[0], 0]} />
          ) : (
            <boxGeometry args={config.size} />
          )}
          <meshBasicMaterial
            color="#ffd84d"
            transparent
            opacity={0.32}
            depthFunc={GreaterDepth}
            depthTest
            depthWrite={false}
          />
        </mesh>
        {isFocused ? (
          <mesh
            renderOrder={30}
            raycast={() => null}
            scale={isDestroyed ? 0.74 : 1.08}
          >
            {config.shape === "head" ? (
              <icosahedronGeometry args={[config.size[0], 0]} />
            ) : (
              <boxGeometry args={config.size} />
            )}
            <meshBasicMaterial
              color="#ff5a3d"
              transparent
              opacity={0.28}
              depthTest={false}
              depthWrite={false}
            />
            <Edges
              color="#ff5a3d"
              depthTest={false}
              depthWrite={false}
              renderOrder={31}
              threshold={4}
              scale={1.012}
            />
          </mesh>
        ) : null}
        {config.id === "head" && faceTexture && (
          <mesh
            position={[0, 0, config.size[0] + 0.02]}
            scale={isDestroyed ? 0.68 : 1}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
          >
            <planeGeometry args={[config.size[0] * 1.05, config.size[1] * 1.05]} />
            <meshBasicMaterial
              map={faceTexture}
              transparent
              depthWrite={true}
              polygonOffset
              polygonOffsetFactor={-4}
            />
          </mesh>
        )}
        {config.id === "head" ? (
          <group
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            scale={isDestroyed ? 0.68 : 1}
          >
            <mesh position={[0, 0.3, 0.02]} scale={[1.08, 0.32, 0.9]}>
              <boxGeometry args={[0.5, 0.28, 0.5]} />
              <meshStandardMaterial color={palette.hair} flatShading roughness={0.84} />
            </mesh>
            {isFemale ? (
              <>
                <mesh position={[-0.34, 0.02, 0.02]} scale={[0.42, 0.9, 0.42]}>
                  <boxGeometry args={[0.24, 0.5, 0.24]} />
                  <meshStandardMaterial color={palette.hair} flatShading roughness={0.86} />
                </mesh>
                <mesh position={[0.34, 0.02, 0.02]} scale={[0.42, 0.9, 0.42]}>
                  <boxGeometry args={[0.24, 0.5, 0.24]} />
                  <meshStandardMaterial color={palette.hair} flatShading roughness={0.86} />
                </mesh>
              </>
            ) : null}
          </group>
        ) : null}
        {config.id === "torso" ? (
          <group
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            scale={isDestroyed ? 0.68 : 1}
          >
            <mesh position={[0, 0.1, 0.27]}>
              <boxGeometry args={[0.38, 0.76, 0.035]} />
              <meshStandardMaterial color={palette.shirt} flatShading roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.08, 0.305]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.18, 0.18, 0.04]} />
              <meshStandardMaterial color={palette.accessory} flatShading roughness={0.74} />
            </mesh>
            <mesh position={[0, -0.24, 0.31]}>
              <boxGeometry args={[isFemale ? 0.24 : 0.16, 0.46, 0.04]} />
              <meshStandardMaterial color={palette.accessory} flatShading roughness={0.74} />
            </mesh>
            {isFemale ? (
              <mesh position={[0, -0.7, 0]} scale={[1.12, 0.42, 1.06]}>
                <boxGeometry args={[0.96, 0.34, 0.54]} />
                <meshStandardMaterial color={palette.legs} flatShading roughness={0.8} />
              </mesh>
            ) : null}
          </group>
        ) : null}
        {(config.id === "leftLeg" || config.id === "rightLeg") ? (
          <group
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            scale={isDestroyed ? 0.68 : 1}
          >
            <mesh position={[0, -0.66, 0.03]}>
              <boxGeometry args={[0.44, 0.16, 0.42]} />
              <meshStandardMaterial color={palette.shoe} flatShading roughness={0.82} />
            </mesh>
          </group>
        ) : null}
      </group>
    </RigidBody>
  );
}

function DebrisChunk({ position, offset, index }: { position: Vec3; offset: Vec3; index: number }) {
  const rigidBody = useRef<RapierRigidBody>(null);

  useEffect(() => {
    rigidBody.current?.applyImpulse(
      {
        x: offset[0] * 11,
        y: 2 + index * 0.7,
        z: offset[2] * 11,
      },
      true,
    );
  }, [index, offset]);

  return (
    <RigidBody
      ref={rigidBody}
      colliders="cuboid"
      position={[
        position[0] + offset[0],
        position[1] + offset[1],
        position[2] + offset[2],
      ]}
      restitution={0.35}
      friction={0.7}
      linearDamping={0.35}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.14, 0.18]} />
        <meshStandardMaterial color={index % 2 ? "#f5c64d" : "#d98245"} flatShading />
        <Edges color="#3f2b24" threshold={14} scale={1.01} />
      </mesh>
    </RigidBody>
  );
}

export function Mannequin() {
  const { strikePart, dragPart } = useWeaponActions();
  const roundId = useGameStore((state) => state.roundId);
  const damage = useGameStore((state) => state.damage);

  return (
    <group key={roundId} position={[0, 0.02, 0]}>
      <CharacterNameLabel />
      {BODY_PARTS.map((part) => (
        <BodyPart
          key={part.id}
          config={part}
          onStrike={strikePart}
          onDrag={dragPart}
        />
      ))}
      {BODY_PARTS.flatMap((part) =>
        damage[part.id] >= 2.55
          ? DEBRIS_OFFSETS.map((offset, index) => (
              <DebrisChunk
                key={`${roundId}-${part.id}-debris-${index}`}
                position={part.position}
                offset={offset}
                index={index}
              />
            ))
          : [],
      )}
    </group>
  );
}
