import { CollisionEnterPayload } from "@react-three/rapier";
import { playSound } from "../game/soundEffects";
import { BodyPartId, BODY_PART_IDS, Vec3 } from "../game/types";
import { useGameStore } from "../game/useGameStore";

const hitCooldown = new Map<string, number>();

type ProjectileKind = "chair" | "finger";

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

  const { damagePart, isComplete } = useGameStore.getState();
  if (isComplete) {
    return;
  }

  const direction = impactDirection(payload);
  const position = contactPosition(payload);
  const stats =
    kind === "chair"
      ? { amount: 1.15, force: 10, sound: "throw" as const }
      : { amount: 0.8, force: 7.5, sound: "impact" as const };

  damagePart(partId, stats.amount, direction, stats.force, position);
  playSound(stats.sound);
}
