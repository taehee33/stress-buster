import { CollisionEnterPayload } from "@react-three/rapier";
import { weaponData } from "../../data/weapons";
import { playSound } from "../game/soundEffects";
import { BodyPartId, BODY_PART_IDS, Vec3 } from "../game/types";
import { useGameStore } from "../game/useGameStore";

const hitCooldown = new Map<string, number>();

type ProjectileKind = "chair" | "finger" | "hammer" | "rocket";

const isBodyPartId = (value: unknown): value is BodyPartId =>
  typeof value === "string" && BODY_PART_IDS.includes(value as BodyPartId);

export const getBodyPartIdFromCollision = (
  payload: CollisionEnterPayload,
): BodyPartId | null => {
  const data = payload.other.rigidBodyObject?.userData as
    | { type?: string; bodyPartId?: string }
    | undefined;

  if (data?.type === "bodyPart" && isBodyPartId(data.bodyPartId)) {
    return data.bodyPartId;
  }

  return null;
};

const contactPosition = (payload: CollisionEnterPayload): Vec3 => {
  const point = payload.manifold.solverContactPoint(0);
  return [point.x, point.y, point.z];
};

const impactDirection = (payload: CollisionEnterPayload): Vec3 => {
  const velocity = payload.target.rigidBody?.linvel();
  if (!velocity) {
    return [0, 0.2, -1];
  }

  const length = Math.hypot(velocity.x, velocity.y, velocity.z) || 1;
  return [velocity.x / length, velocity.y / length, velocity.z / length];
};

export function handleProjectileCollision(
  payload: CollisionEnterPayload,
  kind: ProjectileKind,
  projectileId: number,
) {
  const partId = getBodyPartIdFromCollision(payload);
  if (!partId) {
    return;
  }

  const cooldownKey = `${kind}-${projectileId}-${partId}`;
  const now = performance.now();
  if ((hitCooldown.get(cooldownKey) ?? 0) + 200 > now) {
    return;
  }
  hitCooldown.set(cooldownKey, now);

  const { damagePart, isComplete, spawnImpactSprite, spawnVfx } = useGameStore.getState();
  if (isComplete) {
    return;
  }

  const direction = impactDirection(payload);
  const position = contactPosition(payload);
  const stats =
    kind === "chair"
      ? { amount: weaponData.chair.damage, force: 10, sound: "throw" as const, image: weaponData.chair.impactImage, size: 1.35, label: "CRASH" }
      : kind === "hammer"
        ? { amount: weaponData.punch.damage, force: 12, sound: "impact" as const, image: weaponData.punch.impactImage, size: 1.45, label: "CRASH" }
        : kind === "rocket"
          ? { amount: weaponData.rpg.damage, force: 16, sound: "impact" as const, image: weaponData.rpg.impactImage, size: 1.9, label: "BOOM" }
          : { amount: weaponData.fugun.damage, force: 7.5, sound: "impact" as const, image: weaponData.fugun.impactImage, size: 0.95, label: undefined };

  damagePart(partId, stats.amount, direction, stats.force, position);
  spawnImpactSprite({
    image: stats.image,
    position,
    size: stats.size,
    label: stats.label,
  });

  if (kind === "rocket") {
    BODY_PART_IDS.filter((id) => id !== partId).forEach((id) => {
      damagePart(id, 0.18, direction, 5, position);
    });
    spawnVfx({ kind: "shockwave", position, partId });
  }

  playSound(stats.sound);
}
