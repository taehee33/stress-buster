import { create } from "zustand";
import { loadCharacterProfile, saveCharacterProfile } from "./characterStorage";
import {
  BODY_PART_IDS,
  BodyPartId,
  ChairShot,
  CharacterProfile,
  HammerShot,
  FingerShot,
  ImpactSprite,
  Impact,
  MAX_PART_DAMAGE,
  RocketShot,
  StageId,
  TermiteBug,
  Vec3,
  VfxEvent,
  VfxKind,
  WeaponId,
} from "./types";

type DamageMap = Record<BodyPartId, number>;
type ImpactMap = Partial<Record<BodyPartId, Impact>>;
type ShakeMap = Partial<Record<BodyPartId, number>>;
type PartWorldXMap = Partial<Record<BodyPartId, number>>;
type AimScreenPosition = {
  x: number;
  y: number;
};

type GameState = {
  stage: StageId;
  weapon: WeaponId;
  isAiming: boolean;
  aimScreenPosition: AimScreenPosition | null;
  cameraOffsetX: number;
  focusedPartId?: BodyPartId;
  partWorldX: PartWorldXMap;
  damage: DamageMap;
  impacts: ImpactMap;
  shakes: ShakeMap;
  vfx: VfxEvent[];
  character: CharacterProfile;
  chairs: ChairShot[];
  hammers: HammerShot[];
  fingers: FingerShot[];
  rockets: RocketShot[];
  termites: TermiteBug[];
  impactSprites: ImpactSprite[];
  fireToken: number;
  progress: number;
  isComplete: boolean;
  roundId: number;
  setStage: (stage: StageId) => void;
  setWeapon: (weapon: WeaponId) => void;
  setAiming: (isAiming: boolean, aimScreenPosition?: AimScreenPosition) => void;
  panCamera: (direction: -1 | 1) => void;
  resetCamera: () => void;
  focusPart: (partId: BodyPartId) => void;
  setPartWorldX: (partId: BodyPartId, x: number) => void;
  setCharacter: (patch: Partial<CharacterProfile>) => void;
  damagePart: (
    partId: BodyPartId,
    amount: number,
    direction?: Vec3,
    force?: number,
    hitPosition?: Vec3,
  ) => void;
  spawnVfx: (event: { kind: VfxKind; position: Vec3; partId?: BodyPartId }) => void;
  pruneVfx: (olderThan: number) => void;
  spawnChair: (shot: Omit<ChairShot, "id">) => void;
  removeChair: (id: number) => void;
  spawnHammer: (shot: Omit<HammerShot, "id">) => void;
  removeHammer: (id: number) => void;
  spawnFinger: (shot: Omit<FingerShot, "id">) => void;
  removeFinger: (id: number) => void;
  spawnRocket: (shot: Omit<RocketShot, "id">) => void;
  removeRocket: (id: number) => void;
  spawnTermites: (origin: Vec3, targetPartId: BodyPartId) => void;
  removeTermite: (id: number) => void;
  spawnImpactSprite: (event: Omit<ImpactSprite, "id" | "createdAt">) => void;
  pruneImpactSprites: (olderThan: number) => void;
  resetRound: () => void;
};

const createDamageMap = () =>
  BODY_PART_IDS.reduce((map, partId) => {
    map[partId] = 0;
    return map;
  }, {} as DamageMap);

const getProgress = (damage: DamageMap) => {
  const currentDamage = BODY_PART_IDS.reduce(
    (total, partId) => total + damage[partId],
    0,
  );
  return Math.min(
    100,
    Math.round((currentDamage / (BODY_PART_IDS.length * MAX_PART_DAMAGE)) * 100),
  );
};

const clampCameraOffsetX = (value: number) => Math.max(-4.2, Math.min(4.2, value));

const defaultBodyPartWorldX: Record<BodyPartId, number> = {
  head: 0,
  torso: 0,
  leftArm: -0.88,
  rightArm: 0.83,
  leftLeg: -0.28,
  rightLeg: 0.28,
};

let chairId = 0;
let hammerId = 0;
let fingerId = 0;
let rocketId = 0;
let termiteId = 0;
let vfxId = 0;
let fireTokenId = 0;
let impactSpriteId = 0;

export const useGameStore = create<GameState>((set) => ({
  stage: "classroom",
  weapon: "punch",
  isAiming: false,
  aimScreenPosition: null,
  cameraOffsetX: 0,
  focusedPartId: undefined,
  partWorldX: {},
  damage: createDamageMap(),
  impacts: {},
  shakes: {},
  vfx: [],
  character: loadCharacterProfile(),
  chairs: [],
  hammers: [],
  fingers: [],
  rockets: [],
  termites: [],
  impactSprites: [],
  fireToken: 0,
  progress: 0,
  isComplete: false,
  roundId: 0,
  setStage: (stage) => set({ stage }),
  setWeapon: (weapon) => set({ weapon }),
  setAiming: (isAiming, aimScreenPosition) =>
    set((state) => ({
      isAiming,
      aimScreenPosition: isAiming
        ? aimScreenPosition ?? state.aimScreenPosition
        : null,
    })),
  panCamera: (direction) =>
    set((state) => ({
      cameraOffsetX: clampCameraOffsetX(state.cameraOffsetX + direction * 0.85),
    })),
  resetCamera: () => set({ cameraOffsetX: 0 }),
  focusPart: (partId) =>
    set((state) =>
      state.focusedPartId === partId
        ? {
            focusedPartId: undefined,
            cameraOffsetX: 0,
          }
        : {
            focusedPartId: partId,
            cameraOffsetX: clampCameraOffsetX(
              state.partWorldX[partId] ?? defaultBodyPartWorldX[partId],
            ),
          },
    ),
  setPartWorldX: (partId, x) =>
    set((state) => {
      const previousX = state.partWorldX[partId];
      if (previousX !== undefined && Math.abs(previousX - x) < 0.03) {
        return state;
      }

      return {
        partWorldX: {
          ...state.partWorldX,
          [partId]: x,
        },
      };
    }),
  setCharacter: (patch) =>
    set((state) => {
      const character = { ...state.character, ...patch };
      saveCharacterProfile(character);
      return { character };
    }),
  spawnVfx: (event) =>
    set((state) => ({
      vfx: [
        ...state.vfx.slice(-24),
        {
          id: ++vfxId,
          createdAt: performance.now(),
          ...event,
        },
      ],
    })),
  pruneVfx: (olderThan) =>
    set((state) => ({
      vfx: state.vfx.filter((item) => item.createdAt >= olderThan),
    })),
  damagePart: (partId, amount, direction = [0, 1, -1], force = 5, hitPosition) =>
    set((state) => {
      if (state.isComplete) {
        return state;
      }

      const previousDamage = state.damage[partId];
      const nextDamageValue = Math.min(
        MAX_PART_DAMAGE,
        previousDamage + Math.max(0, amount),
      );
      const nextDamage = {
        ...state.damage,
        [partId]: nextDamageValue,
      };
      const progress = getProgress(nextDamage);
      const token = performance.now();
      const nextShakes = { ...state.shakes };
      const nextVfx = [...state.vfx.slice(-24)];

      if (nextDamageValue < 1.45 && amount > 0) {
        nextShakes[partId] = token;
      }

      if (amount >= 0.55 && hitPosition) {
        nextVfx.push({
          id: ++vfxId,
          kind: "dust",
          position: hitPosition,
          createdAt: token,
          partId,
        });
      }

      return {
        damage: nextDamage,
        progress,
        isComplete: progress >= 100,
        impacts: {
          ...state.impacts,
          [partId]: {
            token,
            direction,
            force,
          },
        },
        shakes: nextShakes,
        vfx: nextVfx,
      };
    }),
  spawnChair: (shot) =>
    set((state) => ({
      fireToken: ++fireTokenId,
      chairs: [
        ...state.chairs.slice(-7),
        {
          id: ++chairId,
          ...shot,
        },
      ],
    })),
  removeChair: (id) =>
    set((state) => ({
      chairs: state.chairs.filter((chair) => chair.id !== id),
    })),
  spawnHammer: (shot) =>
    set((state) => ({
      fireToken: ++fireTokenId,
      hammers: [
        ...state.hammers.slice(-7),
        {
          id: ++hammerId,
          ...shot,
        },
      ],
    })),
  removeHammer: (id) =>
    set((state) => ({
      hammers: state.hammers.filter((hammer) => hammer.id !== id),
    })),
  spawnFinger: (shot) =>
    set((state) => ({
      fireToken: ++fireTokenId,
      fingers: [
        ...state.fingers.slice(-9),
        {
          id: ++fingerId,
          ...shot,
        },
      ],
    })),
  removeFinger: (id) =>
    set((state) => ({
      fingers: state.fingers.filter((finger) => finger.id !== id),
    })),
  spawnRocket: (shot) =>
    set((state) => ({
      fireToken: ++fireTokenId,
      rockets: [
        ...state.rockets.slice(-5),
        {
          id: ++rocketId,
          ...shot,
        },
      ],
    })),
  removeRocket: (id) =>
    set((state) => ({
      rockets: state.rockets.filter((rocket) => rocket.id !== id),
    })),
  spawnTermites: (origin, targetPartId) =>
    set((state) => {
      const newBugs: TermiteBug[] = Array.from({ length: 7 }, () => ({
        id: ++termiteId,
        position: [
          origin[0] + (Math.random() - 0.5) * 0.4,
          origin[1] + (Math.random() - 0.5) * 0.4,
          origin[2] + (Math.random() - 0.5) * 0.4,
        ],
        targetPartId,
        speed: 1.1 + Math.random() * 0.8,
        seed: Math.random() * 100,
      }));
      return {
        fireToken: ++fireTokenId,
        termites: [...state.termites.slice(-42), ...newBugs],
      };
    }),
  removeTermite: (id) =>
    set((state) => ({
      termites: state.termites.filter((bug) => bug.id !== id),
    })),
  spawnImpactSprite: (event) =>
    set((state) => ({
      impactSprites: [
        ...state.impactSprites.slice(-18),
        {
          id: ++impactSpriteId,
          createdAt: performance.now(),
          ...event,
        },
      ],
    })),
  pruneImpactSprites: (olderThan) =>
    set((state) => ({
      impactSprites: state.impactSprites.filter((item) => item.createdAt >= olderThan),
    })),
  resetRound: () =>
    set((state) => ({
      damage: createDamageMap(),
      impacts: {},
      shakes: {},
      vfx: [],
      chairs: [],
      hammers: [],
      fingers: [],
      rockets: [],
      termites: [],
      impactSprites: [],
      fireToken: 0,
      progress: 0,
      isComplete: false,
      isAiming: false,
      aimScreenPosition: null,
      focusedPartId: undefined,
      partWorldX: {},
      cameraOffsetX: 0,
      roundId: state.roundId + 1,
    })),
}));
