import { useEffect } from "react";
import { STAGES, WEAPONS, WeaponId } from "./types";
import { useGameStore } from "./useGameStore";

export function useKeyboardControls() {
  const setWeapon = useGameStore((state) => state.setWeapon);
  const setStage = useGameStore((state) => state.setStage);
  const resetRound = useGameStore((state) => state.resetRound);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") {
        return;
      }

      const weapon = WEAPONS.find((item) => item.hotkey === event.key);
      if (weapon) {
        setWeapon(weapon.id as WeaponId);
      }

      if (event.key.toLowerCase() === "r") {
        resetRound();
      }

      if (event.key.toLowerCase() === "o") {
        setStage(STAGES[0].id);
      }

      if (event.key.toLowerCase() === "c") {
        setStage(STAGES[1].id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resetRound, setStage, setWeapon]);
}
