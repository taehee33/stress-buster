import { useEffect, useState } from "react";
import { GENDERS, OUTFITS, OUTFIT_PALETTES } from "../../core/game/types";
import { useGameStore } from "../../core/game/useGameStore";

type CustomizePanelProps = {
  open: boolean;
  onClose: () => void;
};

export function CustomizePanel({ open, onClose }: CustomizePanelProps) {
  const character = useGameStore((state) => state.character);
  const setCharacter = useGameStore((state) => state.setCharacter);
  const [name, setName] = useState(character.name);
  const [faceImage, setFaceImage] = useState<string | undefined>(character.faceImage);

  useEffect(() => {
    if (open) {
      setName(character.name);
      setFaceImage(character.faceImage);
    }
  }, [open, character.name, character.faceImage]);

  if (!open) {
    return null;
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === "string") {
        setFaceImage(e.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const save = () => {
    setCharacter({
      name: name.trim() || "Mannequin",
      faceImage: faceImage,
    });
    onClose();
  };

  return (
    <div className="customize-overlay pointer-events-auto">
      <div className="customize-panel" role="dialog" aria-label="Character customization">
        <div className="customize-header">
          <h2>CHARACTER</h2>
          <button type="button" className="customize-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <label className="customize-field">
          <span>Name</span>
          <input
            value={name}
            maxLength={16}
            onChange={(event) => setName(event.target.value)}
            placeholder="Mannequin"
          />
        </label>

        <label className="customize-field">
          <span>Face Image</span>
          <div className="flex items-center gap-3 mt-1">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              id="face-image-upload"
              onChange={handleImageChange}
            />
            <label
              htmlFor="face-image-upload"
              className="cursor-pointer bg-[#263653] text-[#fff1cd] hover:bg-[#f6c64e] hover:text-[#172033] px-3 py-1.5 rounded-md border border-[#253047] font-black text-[0.68rem] transition duration-150 inline-block pointer-events-auto"
            >
              UPLOAD PHOTO
            </label>
            {faceImage && (
              <button
                type="button"
                className="bg-[#ff604d] hover:bg-[#f3493b] text-white font-black text-[0.68rem] px-3 py-1.5 rounded-md transition duration-150 pointer-events-auto"
                onClick={() => setFaceImage(undefined)}
              >
                REMOVE
              </button>
            )}
          </div>
          {faceImage && (
            <div className="mt-2 h-14 w-14 rounded-md border border-[#253047] overflow-hidden bg-white">
              <img src={faceImage} alt="Uploaded face" className="h-full w-full object-cover" />
            </div>
          )}
        </label>


        <div className="customize-field">
          <span>Gender</span>
          <div className="gender-toggle" role="group" aria-label="Gender">
            {GENDERS.map((gender) => (
              <button
                key={gender.id}
                type="button"
                className={`gender-button ${
                  character.gender === gender.id ? "is-active" : ""
                }`}
                onClick={() => setCharacter({ gender: gender.id })}
              >
                {gender.label}
              </button>
            ))}
          </div>
        </div>

        <div className="customize-field">
          <span>Outfit</span>
          <div className="outfit-grid">
            {OUTFITS.map((outfit) => {
              const palette = OUTFIT_PALETTES[character.gender][outfit.id];
              const isActive = character.outfit === outfit.id;
              return (
              <button
                key={outfit.id}
                type="button"
                className={`outfit-card ${isActive ? "is-active" : ""}`}
                onClick={() => setCharacter({ outfit: outfit.id })}
              >
                <span className="outfit-preview" aria-hidden="true">
                  {palette.preview.map((color) => (
                    <i key={color} style={{ background: color }} />
                  ))}
                </span>
                <span className="outfit-label">{outfit.label}</span>
                <span className="outfit-meta">
                  {character.gender === "male" ? "남" : "여"} · {outfit.shortLabel}
                </span>
              </button>
              );
            })}
          </div>
        </div>

        <p className="customize-note">Character settings are saved on this device.</p>

        <button type="button" className="customize-save" onClick={save}>
          SAVE
        </button>
      </div>
    </div>
  );
}
