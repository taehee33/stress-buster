export type StageId = "office" | "classroom";

export type WeaponId =
  | "punch"
  | "laser"
  | "chair"
  | "fugun"
  | "chainsaw"
  | "termites"
  | "rpg";

export type BodyPartId =
  | "head"
  | "torso"
  | "leftArm"
  | "rightArm"
  | "leftLeg"
  | "rightLeg";

export type GenderId = "male" | "female";

export type OutfitId = "business" | "teacher" | "schoolFriend";

export type Vec3 = [number, number, number];

export type Impact = {
  token: number;
  direction: Vec3;
  force: number;
};

export type ChairShot = {
  id: number;
  position: Vec3;
  velocity: Vec3;
};

export type FingerShot = {
  id: number;
  position: Vec3;
  velocity: Vec3;
};

export type HammerShot = {
  id: number;
  position: Vec3;
  velocity: Vec3;
};

export type RocketShot = {
  id: number;
  position: Vec3;
  velocity: Vec3;
};

export type TermiteBug = {
  id: number;
  position: Vec3;
  targetPartId: BodyPartId;
  speed: number;
  seed: number;
};

export type ImpactSprite = {
  id: number;
  image: string;
  position: Vec3;
  createdAt: number;
  size: number;
  label?: string;
};

export type WeaponDefinition = {
  id: WeaponId;
  label: string;
  hotkey: string;
  tone: string;
};

export type VfxKind = "shockwave" | "dust" | "shake";

export type VfxEvent = {
  id: number;
  kind: VfxKind;
  position: Vec3;
  createdAt: number;
  partId?: BodyPartId;
};

export type CharacterProfile = {
  name: string;
  gender: GenderId;
  outfit: OutfitId;
  faceImage?: string;
};

export const DEFAULT_CHARACTER: CharacterProfile = {
  name: "Mannequin",
  gender: "male",
  outfit: "business",
};

export type OutfitPalette = {
  skin: string;
  hair: string;
  torso: string;
  shirt: string;
  legs: string;
  accessory: string;
  shoe: string;
  preview: [string, string, string];
};

export const GENDERS: { id: GenderId; label: string }[] = [
  { id: "male", label: "남" },
  { id: "female", label: "여" },
];

export const OUTFITS: { id: OutfitId; label: string; shortLabel: string }[] = [
  { id: "business", label: "직장인 정장", shortLabel: "정장" },
  { id: "teacher", label: "선생님 옷", shortLabel: "선생님" },
  { id: "schoolFriend", label: "교복 친구", shortLabel: "교복" },
];

export const OUTFIT_PALETTES: Record<GenderId, Record<OutfitId, OutfitPalette>> = {
  male: {
    business: {
      skin: "#f1b58d",
      hair: "#2a211d",
      torso: "#1f3152",
      shirt: "#f6efe1",
      legs: "#172033",
      accessory: "#d14c45",
      shoe: "#101827",
      preview: ["#1f3152", "#f6efe1", "#d14c45"],
    },
    teacher: {
      skin: "#f1b58d",
      hair: "#473326",
      torso: "#8b6c4f",
      shirt: "#f2e0bd",
      legs: "#40516d",
      accessory: "#315f8f",
      shoe: "#2f2c2a",
      preview: ["#8b6c4f", "#f2e0bd", "#40516d"],
    },
    schoolFriend: {
      skin: "#f1b58d",
      hair: "#231815",
      torso: "#2f4772",
      shirt: "#fff1cd",
      legs: "#243553",
      accessory: "#f0b43e",
      shoe: "#172033",
      preview: ["#2f4772", "#fff1cd", "#f0b43e"],
    },
  },
  female: {
    business: {
      skin: "#f2b98f",
      hair: "#3a241d",
      torso: "#3a3f4d",
      shirt: "#fff2d4",
      legs: "#323643",
      accessory: "#d7a65a",
      shoe: "#171923",
      preview: ["#3a3f4d", "#fff2d4", "#d7a65a"],
    },
    teacher: {
      skin: "#f2b98f",
      hair: "#5b3728",
      torso: "#6ba6d8",
      shirt: "#fff1cd",
      legs: "#315f8f",
      accessory: "#f0b863",
      shoe: "#20324f",
      preview: ["#6ba6d8", "#fff1cd", "#315f8f"],
    },
    schoolFriend: {
      skin: "#f2b98f",
      hair: "#2b1d1a",
      torso: "#2f4772",
      shirt: "#fff1cd",
      legs: "#8a3e4b",
      accessory: "#d14c45",
      shoe: "#172033",
      preview: ["#2f4772", "#fff1cd", "#8a3e4b"],
    },
  },
};

export const getOutfitPalette = (character: CharacterProfile) =>
  OUTFIT_PALETTES[character.gender]?.[character.outfit] ??
  OUTFIT_PALETTES[DEFAULT_CHARACTER.gender][DEFAULT_CHARACTER.outfit];

export const CHARACTER_STORAGE_KEY = "stress-buster-character";

export const MAX_PART_DAMAGE = 3;

export const BODY_PART_IDS: BodyPartId[] = [
  "head",
  "torso",
  "leftArm",
  "rightArm",
  "leftLeg",
  "rightLeg",
];

export const STAGES: { id: StageId; label: string; shortLabel: string }[] = [
  { id: "office", label: "Office", shortLabel: "OFFICE" },
  { id: "classroom", label: "Classroom", shortLabel: "CLASS" },
];

export const WEAPONS: WeaponDefinition[] = [
  { id: "punch", label: "Hammer", hotkey: "1", tone: "impact" },
  { id: "laser", label: "Laser", hotkey: "2", tone: "slice" },
  { id: "chair", label: "Chair Toss", hotkey: "3", tone: "throw" },
  { id: "fugun", label: "F-U Gun", hotkey: "4", tone: "impact" },
  { id: "chainsaw", label: "Chainsaw", hotkey: "5", tone: "saw" },
  { id: "termites", label: "Termites", hotkey: "6", tone: "gnaw" },
  { id: "rpg", label: "RPG-7", hotkey: "7", tone: "explosion" },
];
