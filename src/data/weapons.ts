import hammerImage from "../assets/game/weapons/hammer.png";
import laserImage from "../assets/game/weapons/laser_gun.png";
import fuGunImage from "../assets/game/weapons/fu_gun.png";
import chainsawImage from "../assets/game/weapons/chainsaw.png";
import termitesImage from "../assets/game/weapons/termites.png";
import rpgImage from "../assets/game/weapons/rpg7.png";
import hammerProjectileImage from "../assets/game/projectiles/hammer_projectile.png";
import laserProjectileImage from "../assets/game/projectiles/laser_projectile.png";
import fingerProjectileImage from "../assets/game/projectiles/finger_projectile.png";
import sawProjectileImage from "../assets/game/projectiles/saw_projectile.png";
import termiteProjectileImage from "../assets/game/projectiles/termite_projectile.png";
import rocketProjectileImage from "../assets/game/projectiles/rocket_projectile.png";
import smallImpactImage from "../assets/game/impact_effects/small_impact.png";
import mediumImpactImage from "../assets/game/impact_effects/medium_impact.png";
import bigImpactImage from "../assets/game/impact_effects/big_impact.png";
import destructionImpactImage from "../assets/game/impact_effects/destruction.png";
import { WeaponId } from "../core/game/types";

export type ProjectileType =
  | "none"
  | "hammer"
  | "laser"
  | "chair"
  | "finger"
  | "saw"
  | "termites"
  | "rocket";

export type ImpactType = "small" | "medium" | "big" | "destruction";

export type FireMode = "single" | "hold" | "drag";

export type WeaponData = {
  id: WeaponId;
  label: string;
  shortLabel: string;
  desc: string;
  hotkey: string;
  damage: number;
  cooldown: number;
  speed: number;
  projectileType: ProjectileType;
  impactType: ImpactType;
  fireMode: FireMode;
  image?: string;
  projectileImage?: string;
  impactImage: string;
};

export const impactImages: Record<ImpactType, string> = {
  small: smallImpactImage,
  medium: mediumImpactImage,
  big: bigImpactImage,
  destruction: destructionImpactImage,
};

export const weaponData: Record<WeaponId, WeaponData> = {
  punch: {
    id: "punch",
    label: "HAMMER",
    shortLabel: "HAMMER",
    desc: "plastic impact",
    hotkey: "1",
    damage: 1.05,
    cooldown: 430,
    speed: 15,
    projectileType: "hammer",
    impactType: "big",
    fireMode: "single",
    image: hammerImage,
    projectileImage: hammerProjectileImage,
    impactImage: bigImpactImage,
  },
  laser: {
    id: "laser",
    label: "LASER",
    shortLabel: "LASER",
    desc: "drag to slice",
    hotkey: "2",
    damage: 0.42,
    cooldown: 95,
    speed: 0,
    projectileType: "laser",
    impactType: "medium",
    fireMode: "drag",
    image: laserImage,
    projectileImage: laserProjectileImage,
    impactImage: mediumImpactImage,
  },
  chair: {
    id: "chair",
    label: "CHAIR TOSS",
    shortLabel: "CHAIR",
    desc: "throw physics",
    hotkey: "3",
    damage: 1.3,
    cooldown: 520,
    speed: 18,
    projectileType: "chair",
    impactType: "big",
    fireMode: "single",
    impactImage: bigImpactImage,
  },
  fugun: {
    id: "fugun",
    label: "F-U GUN",
    shortLabel: "F-U GUN",
    desc: "middle finger",
    hotkey: "4",
    damage: 0.85,
    cooldown: 150,
    speed: 16,
    projectileType: "finger",
    impactType: "small",
    fireMode: "hold",
    image: fuGunImage,
    projectileImage: fingerProjectileImage,
    impactImage: smallImpactImage,
  },
  chainsaw: {
    id: "chainsaw",
    label: "CHAINSAW",
    shortLabel: "CHAINSAW",
    desc: "rapid drag slice",
    hotkey: "5",
    damage: 0.2,
    cooldown: 55,
    speed: 0,
    projectileType: "saw",
    impactType: "medium",
    fireMode: "drag",
    image: chainsawImage,
    projectileImage: sawProjectileImage,
    impactImage: mediumImpactImage,
  },
  termites: {
    id: "termites",
    label: "TERMITES",
    shortLabel: "TERMITES",
    desc: "chewing bug swarm",
    hotkey: "6",
    damage: 0.08,
    cooldown: 360,
    speed: 1.6,
    projectileType: "termites",
    impactType: "small",
    fireMode: "hold",
    image: termitesImage,
    projectileImage: termiteProjectileImage,
    impactImage: smallImpactImage,
  },
  rpg: {
    id: "rpg",
    label: "RPG-7",
    shortLabel: "RPG-7",
    desc: "explosive gag",
    hotkey: "7",
    damage: 1.65,
    cooldown: 820,
    speed: 9,
    projectileType: "rocket",
    impactType: "destruction",
    fireMode: "single",
    image: rpgImage,
    projectileImage: rocketProjectileImage,
    impactImage: destructionImpactImage,
  },
};

export const weapons = Object.values(weaponData);
