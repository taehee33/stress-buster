import {
  CHARACTER_STORAGE_KEY,
  CharacterProfile,
  DEFAULT_CHARACTER,
  GENDERS,
  OUTFITS,
} from "./types";

const isValidGender = (value: unknown): value is CharacterProfile["gender"] =>
  typeof value === "string" && GENDERS.some((gender) => gender.id === value);

const isValidOutfit = (value: unknown): value is CharacterProfile["outfit"] =>
  typeof value === "string" && OUTFITS.some((outfit) => outfit.id === value);

export const loadCharacterProfile = (): CharacterProfile => {
  if (typeof window === "undefined") {
    return DEFAULT_CHARACTER;
  }

  try {
    const raw = window.localStorage.getItem(CHARACTER_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_CHARACTER;
    }

    const parsed = JSON.parse(raw) as Partial<CharacterProfile>;
    return {
      name: parsed.name?.trim() || DEFAULT_CHARACTER.name,
      gender: isValidGender(parsed.gender) ? parsed.gender : DEFAULT_CHARACTER.gender,
      outfit: isValidOutfit(parsed.outfit) ? parsed.outfit : DEFAULT_CHARACTER.outfit,
      faceImage: typeof parsed.faceImage === "string" ? parsed.faceImage : undefined,
    };
  } catch {
    return DEFAULT_CHARACTER;
  }
};

export const saveCharacterProfile = (profile: CharacterProfile) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(CHARACTER_STORAGE_KEY, JSON.stringify(profile));
};
