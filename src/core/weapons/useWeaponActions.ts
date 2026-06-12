import { ThreeEvent, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Plane, Raycaster, Vector2, Vector3 } from "three";
import { weaponData } from "../../data/weapons";
import { playSound } from "../game/soundEffects";
import { BodyPartId, BODY_PART_IDS } from "../game/types";
import { useGameStore } from "../game/useGameStore";

const vectorToTuple = (vector: Vector3): [number, number, number] => [
  vector.x,
  vector.y,
  vector.z,
];

const muzzlePlane = new Plane(new Vector3(0, 1, 0), -0.72);
const muzzleRaycaster = new Raycaster();

type AimSnapshot = {
  point: Vector3;
  rayDirection: Vector3;
};

type ProjectileWeaponId = "punch" | "chair" | "fugun" | "termites" | "rpg";

type MuzzleConfig = {
  screenX: number;
  screenY: number;
  forwardOffset: number;
  lift: number;
};

const MUZZLE_CONFIG: Record<ProjectileWeaponId, MuzzleConfig> = {
  punch: { screenX: 0.56, screenY: 0.835, forwardOffset: 0.28, lift: 0.09 },
  fugun: { screenX: 0.62, screenY: 0.875, forwardOffset: 0.34, lift: 0.04 },
  chair: { screenX: 0.57, screenY: 0.825, forwardOffset: 0.28, lift: 0.08 },
  termites: { screenX: 0.61, screenY: 0.855, forwardOffset: 0.22, lift: 0.04 },
  rpg: { screenX: 0.6, screenY: 0.845, forwardOffset: 0.42, lift: 0.04 },
};

const getConfigForWeapon = (weaponId: ProjectileWeaponId) => MUZZLE_CONFIG[weaponId];

export function useWeaponActions() {
  const weapon = useGameStore((state) => state.weapon);
  const damagePart = useGameStore((state) => state.damagePart);
  const spawnChair = useGameStore((state) => state.spawnChair);
  const spawnHammer = useGameStore((state) => state.spawnHammer);
  const spawnFinger = useGameStore((state) => state.spawnFinger);
  const spawnRocket = useGameStore((state) => state.spawnRocket);
  const spawnTermites = useGameStore((state) => state.spawnTermites);
  const spawnImpactSprite = useGameStore((state) => state.spawnImpactSprite);
  const spawnVfx = useGameStore((state) => state.spawnVfx);
  const setAiming = useGameStore((state) => state.setAiming);
  const camera = useThree((state) => state.camera);
  const laserHits = useRef<Partial<Record<BodyPartId, number>>>({});
  const chainsawHits = useRef<Partial<Record<BodyPartId, number>>>({});
  const fireLoop = useRef<number | null>(null);
  const aimStopTimeout = useRef<number | null>(null);
  const latestAim = useRef<AimSnapshot | null>(null);
  const latestTargetPart = useRef<BodyPartId | null>(null);

  const getFireInterval = () => {
    const currentWeapon = useGameStore.getState().weapon;

    return weaponData[currentWeapon].fireMode === "single"
      ? 0
      : weaponData[currentWeapon].cooldown;
  };

  const captureAim = (event: ThreeEvent<PointerEvent>): AimSnapshot => ({
    point: event.point.clone(),
    rayDirection: event.ray.direction.clone().normalize(),
  });

  const getAimScreenPosition = (event: ThreeEvent<PointerEvent>) => ({
    x: event.nativeEvent.clientX,
    y: event.nativeEvent.clientY,
  });

  const setAimingFromEvent = (
    event: ThreeEvent<PointerEvent>,
    isActive = true,
  ) => {
    if (aimStopTimeout.current !== null) {
      window.clearTimeout(aimStopTimeout.current);
      aimStopTimeout.current = null;
    }

    setAiming(isActive, getAimScreenPosition(event));
  };

  const getWeaponMuzzle = (config: MuzzleConfig) => {
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    const screenX = width < 640 ? Math.min(0.7, config.screenX + 0.035) : config.screenX;
    const screenY = height < 700 ? Math.max(0.72, config.screenY - 0.035) : config.screenY;
    const ndc = new Vector2(screenX * 2 - 1, -(screenY * 2 - 1));
    const fallback = camera.position
      .clone()
      .add(camera.getWorldDirection(new Vector3()).multiplyScalar(1.8));
    const muzzle = new Vector3();

    muzzleRaycaster.setFromCamera(ndc, camera);

    if (!muzzleRaycaster.ray.intersectPlane(muzzlePlane, muzzle)) {
      return fallback;
    }

    const cameraOffset = useGameStore.getState().cameraOffsetX;
    const horizontalNudge = width < 640 ? 0.12 : 0;
    const depthNudge = height < 700 ? 0.18 : 0;

    return muzzle.add(
      new Vector3(cameraOffset * 0.04 + horizontalNudge, config.lift, depthNudge),
    );
  };

  const getShotDirection = (
    target: Vector3,
    muzzle: Vector3,
    fallbackDirection: Vector3,
  ) => {
    const direction = target.clone().sub(muzzle);

    if (direction.lengthSq() < 0.0001) {
      return fallbackDirection.clone().normalize();
    }

    return direction.normalize();
  };

  const getProjectileOrigin = (config: MuzzleConfig, aim: AimSnapshot) => {
    const muzzle = getWeaponMuzzle(config);
    const direction = getShotDirection(aim.point, muzzle, aim.rayDirection);
    const position = muzzle
      .clone()
      .add(direction.clone().multiplyScalar(config.forwardOffset));

    return { position, direction };
  };

  const throwChair = (aim: AimSnapshot) => {
    const config = getConfigForWeapon("chair");
    const { position, direction } = getProjectileOrigin(config, aim);
    const velocity = direction.clone().multiplyScalar(18);

    spawnChair({
      position: vectorToTuple(position),
      velocity: vectorToTuple(velocity),
    });
  };

  const throwHammer = (aim: AimSnapshot) => {
    const config = getConfigForWeapon("punch");
    const { position, direction } = getProjectileOrigin(config, aim);
    const velocity = direction.clone().multiplyScalar(weaponData.punch.speed);

    spawnHammer({
      position: vectorToTuple(position),
      velocity: vectorToTuple(velocity),
    });
  };

  const shootFinger = (aim: AimSnapshot) => {
    const config = getConfigForWeapon("fugun");
    const { position, direction } = getProjectileOrigin(config, aim);
    const velocity = direction.clone().multiplyScalar(16);

    spawnFinger({
      position: vectorToTuple(position),
      velocity: vectorToTuple(velocity),
    });
  };

  const shootRocket = (aim: AimSnapshot) => {
    const config = getConfigForWeapon("rpg");
    const { position, direction } = getProjectileOrigin(config, aim);
    const velocity = direction.clone().multiplyScalar(weaponData.rpg.speed);

    spawnRocket({
      position: vectorToTuple(position),
      velocity: vectorToTuple(velocity),
    });
  };

  const spawnWeaponImpact = (
    weaponId: keyof typeof weaponData,
    position: [number, number, number],
    size = 1,
    label?: string,
  ) => {
    spawnImpactSprite({
      image: weaponData[weaponId].impactImage,
      position,
      size,
      label,
    });
  };

  const scheduleDirectImpact = (
    weaponId: "punch" | "rpg",
    partId: BodyPartId,
    direction: [number, number, number],
    position: [number, number, number],
  ) => {
    const delay = weaponId === "rpg" ? 430 : 250;
    window.setTimeout(() => {
      if (useGameStore.getState().isComplete) {
        return;
      }

      const data = weaponData[weaponId];
      const force = weaponId === "rpg" ? 16 : 12;
      damagePart(partId, data.damage, direction, force, position);
      spawnWeaponImpact(
        weaponId,
        position,
        weaponId === "rpg" ? 1.9 : 1.45,
        weaponId === "rpg" ? "BOOM" : "CRASH",
      );

      if (weaponId === "rpg") {
        BODY_PART_IDS.filter((id) => id !== partId).forEach((id) => {
          damagePart(id, 0.18, direction, 5, position);
        });
        spawnVfx({ kind: "shockwave", position, partId });
      }

      playSound("impact");
    }, delay);
  };

  const fireFromWeapon = (aim: AimSnapshot, targetPart?: BodyPartId | null) => {
    const currentWeapon = useGameStore.getState().weapon;

    if (currentWeapon === "laser" && targetPart) {
      damagePart(
        targetPart,
        0.4,
        vectorToTuple(aim.rayDirection),
        3.5,
        vectorToTuple(aim.point),
      );
      spawnWeaponImpact("laser", vectorToTuple(aim.point), 0.9);
      playSound("slice");
    }

    if (currentWeapon === "chainsaw" && targetPart) {
      damagePart(
        targetPart,
        0.18,
        vectorToTuple(aim.rayDirection),
        4.0,
        vectorToTuple(aim.point),
      );
      spawnWeaponImpact("chainsaw", vectorToTuple(aim.point), 0.85);
      playSound("saw");
    }

    if (currentWeapon === "chair") {
      if (targetPart) {
        damagePart(
          targetPart,
          0.85,
          vectorToTuple(aim.rayDirection),
          8,
          vectorToTuple(aim.point),
        );
        spawnWeaponImpact("chair", vectorToTuple(aim.point), 1.25, "CRASH");
      }
      throwChair(aim);
      playSound("throw");
    }

    if (currentWeapon === "fugun") {
      if (targetPart) {
        damagePart(
          targetPart,
          0.55,
          vectorToTuple(aim.rayDirection),
          5.5,
          vectorToTuple(aim.point),
        );
        spawnWeaponImpact("fugun", vectorToTuple(aim.point), 0.72);
      }
      shootFinger(aim);
      playSound("impact");
    }

    if (currentWeapon === "termites") {
      const termiteTarget =
        targetPart ??
        BODY_PART_IDS[Math.floor(Math.random() * BODY_PART_IDS.length)];
      const config = getConfigForWeapon("termites");
      const { position } = getProjectileOrigin(config, aim);
      spawnTermites(vectorToTuple(position), termiteTarget);
      playSound("gnaw");
    }
  };

  const stopContinuousFire = () => {
    if (fireLoop.current !== null) {
      window.clearInterval(fireLoop.current);
      fireLoop.current = null;
    }

    latestAim.current = null;
    latestTargetPart.current = null;

    if (aimStopTimeout.current !== null) {
      window.clearTimeout(aimStopTimeout.current);
    }

    aimStopTimeout.current = window.setTimeout(() => {
      setAiming(false);
      aimStopTimeout.current = null;
    }, 650);
  };

  const startContinuousFire = (
    event: ThreeEvent<PointerEvent>,
    targetPart?: BodyPartId | null,
  ) => {
    const interval = getFireInterval();
    setAimingFromEvent(event);

    if (!interval) {
      stopContinuousFire();
      return;
    }

    latestAim.current = captureAim(event);
    latestTargetPart.current = targetPart ?? null;

    if (fireLoop.current !== null) {
      return;
    }

    fireLoop.current = window.setInterval(() => {
      if (!latestAim.current) {
        return;
      }

      fireFromWeapon(latestAim.current, latestTargetPart.current);
    }, interval);
  };

  const continueContinuousFire = (
    event: ThreeEvent<PointerEvent>,
    targetPart?: BodyPartId | null,
  ) => {
    if (event.nativeEvent.buttons !== 1) {
      stopContinuousFire();
      return;
    }

    if (fireLoop.current !== null) {
      latestAim.current = captureAim(event);
      if (targetPart) {
        latestTargetPart.current = targetPart;
      }
      setAimingFromEvent(event);
    }
  };

  useEffect(() => {
    window.addEventListener("pointerup", stopContinuousFire);
    window.addEventListener("pointercancel", stopContinuousFire);
    window.addEventListener("blur", stopContinuousFire);

    return () => {
      window.removeEventListener("pointerup", stopContinuousFire);
      window.removeEventListener("pointercancel", stopContinuousFire);
      window.removeEventListener("blur", stopContinuousFire);
      if (fireLoop.current !== null) {
        window.clearInterval(fireLoop.current);
        fireLoop.current = null;
      }
      if (aimStopTimeout.current !== null) {
        window.clearTimeout(aimStopTimeout.current);
        aimStopTimeout.current = null;
      }
      latestAim.current = null;
      latestTargetPart.current = null;
      setAiming(false);
    };
  }, []);

  const hitPosition = (event: ThreeEvent<PointerEvent>) =>
    vectorToTuple(event.point);

  const strikePart = (partId: BodyPartId, event: ThreeEvent<PointerEvent>) => {
    const direction = event.ray.direction.clone().normalize();
    const position = hitPosition(event);
    setAimingFromEvent(event);

    if (weapon === "punch") {
      throwHammer(captureAim(event));
      scheduleDirectImpact("punch", partId, vectorToTuple(direction), position);
      playSound("throw");
      return;
    }

    if (weapon === "laser") {
      damagePart(partId, 0.55, vectorToTuple(direction), 4, position);
      spawnWeaponImpact("laser", position, 0.9);
      startContinuousFire(event, partId);
      playSound("slice");
      return;
    }

    if (weapon === "chainsaw") {
      damagePart(partId, 0.25, vectorToTuple(direction), 4.5, position);
      spawnWeaponImpact("chainsaw", position, 0.85);
      startContinuousFire(event, partId);
      playSound("saw");
      return;
    }

    if (weapon === "termites") {
      const aim = captureAim(event);
      const config = getConfigForWeapon("termites");
      const { position: origin } = getProjectileOrigin(config, aim);
      spawnTermites(vectorToTuple(origin), partId);
      startContinuousFire(event, partId);
      playSound("gnaw");
      return;
    }

    if (weapon === "fugun") {
      damagePart(partId, 0.95, vectorToTuple(direction), 8, position);
      spawnWeaponImpact("fugun", position, 0.72);
      shootFinger(captureAim(event));
      startContinuousFire(event, partId);
      playSound("impact");
      return;
    }

    if (weapon === "chair") {
      damagePart(partId, 1.3, vectorToTuple(direction), 10, position);
      spawnWeaponImpact("chair", position, 1.25, "CRASH");
      throwChair(captureAim(event));
      startContinuousFire(event, partId);
      playSound("throw");
      return;
    }

    if (weapon === "rpg") {
      shootRocket(captureAim(event));
      scheduleDirectImpact("rpg", partId, vectorToTuple(direction), position);
      playSound("throw");
      return;
    }
  };

  const dragPart = (partId: BodyPartId, event: ThreeEvent<PointerEvent>) => {
    if (event.nativeEvent.buttons !== 1) {
      stopContinuousFire();
      return;
    }

    setAimingFromEvent(event);
    continueContinuousFire(event, partId);

    if (fireLoop.current !== null && (weapon === "laser" || weapon === "chainsaw")) {
      return;
    }

    const now = performance.now();

    if (weapon === "laser") {
      if ((laserHits.current[partId] ?? 0) + 95 > now) {
        return;
      }
      laserHits.current[partId] = now;
      damagePart(
        partId,
        0.4,
        vectorToTuple(event.ray.direction.clone().normalize()),
        3.5,
        hitPosition(event),
      );
      spawnWeaponImpact("laser", hitPosition(event), 0.85);
      playSound("slice");
    }

    if (weapon === "chainsaw") {
      if ((chainsawHits.current[partId] ?? 0) + 55 > now) {
        return;
      }
      chainsawHits.current[partId] = now;
      damagePart(
        partId,
        0.18,
        vectorToTuple(event.ray.direction.clone().normalize()),
        4.0,
        hitPosition(event),
      );
      spawnWeaponImpact("chainsaw", hitPosition(event), 0.8);
      playSound("saw");
    }
  };

  const strikeSpace = (event: ThreeEvent<PointerEvent>) => {
    setAimingFromEvent(event);

    if (weapon === "punch") {
      throwHammer(captureAim(event));
      playSound("throw");
    }

    if (weapon === "chair") {
      throwChair(captureAim(event));
      startContinuousFire(event);
      playSound("throw");
    }

    if (weapon === "fugun") {
      shootFinger(captureAim(event));
      startContinuousFire(event);
      playSound("impact");
    }

    if (weapon === "termites") {
      const targetPart = BODY_PART_IDS[Math.floor(Math.random() * BODY_PART_IDS.length)];
      const aim = captureAim(event);
      const config = getConfigForWeapon("termites");
      const { position: origin } = getProjectileOrigin(config, aim);
      spawnTermites(vectorToTuple(origin), targetPart);
      startContinuousFire(event, targetPart);
      playSound("gnaw");
    }

    if (weapon === "rpg") {
      shootRocket(captureAim(event));
      playSound("throw");
    }
  };

  return { strikePart, dragPart, strikeSpace, continueContinuousFire, stopContinuousFire };
}
