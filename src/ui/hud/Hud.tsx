import {
  ArrowLeft,
  ArrowRight,
  Armchair,
  Building2,
  Bug,
  Crosshair,
  GraduationCap,
  Hammer,
  Map,
  RefreshCw,
  RotateCcw,
  Wrench,
  Zap,
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import {
  BODY_PART_IDS,
  BodyPartId,
  MAX_PART_DAMAGE,
  STAGES,
  StageId,
  WeaponId,
} from "../../core/game/types";
import { playSound } from "../../core/game/soundEffects";
import { useGameStore } from "../../core/game/useGameStore";
import { weaponData, weapons } from "../../data/weapons";
import { CustomizePanel } from "../menus/CustomizePanel";

const stageIcons: Record<StageId, typeof Building2> = {
  office: Building2,
  classroom: GraduationCap,
};

const stageLabel: Record<StageId, string> = {
  office: "OFFICE",
  classroom: "CLASSROOM",
};

const weaponIcons: Record<WeaponId, typeof Hammer> = {
  punch: Hammer,
  laser: Zap,
  chair: Armchair,
  fugun: Crosshair,
  chainsaw: Wrench,
  termites: Bug,
  rpg: Crosshair,
};

const bodyPartLabels: Record<BodyPartId, string> = {
  head: "HEAD",
  torso: "TORSO",
  leftArm: "L ARM",
  rightArm: "R ARM",
  leftLeg: "L LEG",
  rightLeg: "R LEG",
};

function WeaponViewport({
  weapon,
  fireToken,
  isAiming,
  aimScreenPosition,
}: {
  weapon: WeaponId;
  fireToken: number;
  isAiming: boolean;
  aimScreenPosition: { x: number; y: number } | null;
}) {
  const currentWeapon = weaponData[weapon];
  const hasWeaponImage = Boolean(currentWeapon.image);
  const weaponStyle = currentWeapon.projectileImage
    ? ({
        "--projectile-image": `url(${currentWeapon.projectileImage})`,
      } as CSSProperties)
    : undefined;
  const reticleStyle = aimScreenPosition
    ? {
        left: `${aimScreenPosition.x}px`,
        top: `${aimScreenPosition.y}px`,
      }
    : undefined;

  return (
    <div className={`weapon-viewport ${isAiming ? "is-aiming" : ""}`} aria-hidden="true">
      <div className="reticle" style={reticleStyle}>
        <span />
        <span />
        <span />
        <span />
      </div>
      <div
        className={`fps-weapon fps-weapon-${weapon} ${hasWeaponImage ? "has-image" : ""}`}
        style={weaponStyle}
      >
        <span className="weapon-shadow" />
        {currentWeapon.image ? (
          <img className="fps-weapon-image" src={currentWeapon.image} alt="" draggable={false} />
        ) : null}
        {fireToken > 0 ? (
          <>
            <span key={`tracer-${fireToken}`} className="weapon-fire-tracer" />
            <span key={`flash-${fireToken}`} className="weapon-fire-flash" />
            <span key={`burst-${fireToken}`} className="weapon-fire-burst" />
          </>
        ) : null}
        <span className="weapon-body" />
        <span className="weapon-accent" />
        <span className="weapon-barrel" />
        <span className="weapon-edge" />
        <span className="weapon-grip" />
        <span className="weapon-trigger" />
        <span className="weapon-detail weapon-detail-a" />
        <span className="weapon-detail weapon-detail-b" />
        <span className="weapon-label">{currentWeapon.shortLabel}</span>
      </div>
    </div>
  );
}

export function Hud() {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const stage = useGameStore((state) => state.stage);
  const weapon = useGameStore((state) => state.weapon);
  const isAiming = useGameStore((state) => state.isAiming);
  const aimScreenPosition = useGameStore((state) => state.aimScreenPosition);
  const damage = useGameStore((state) => state.damage);
  const fireToken = useGameStore((state) => state.fireToken);
  const focusedPartId = useGameStore((state) => state.focusedPartId);
  const progress = useGameStore((state) => state.progress);
  const isComplete = useGameStore((state) => state.isComplete);
  const characterName = useGameStore((state) => state.character.name);
  const setStage = useGameStore((state) => state.setStage);
  const setWeapon = useGameStore((state) => state.setWeapon);
  const panCamera = useGameStore((state) => state.panCamera);
  const resetCamera = useGameStore((state) => state.resetCamera);
  const focusPart = useGameStore((state) => state.focusPart);
  const resetRound = useGameStore((state) => state.resetRound);
  const focusedPartLabel = focusedPartId ? bodyPartLabels[focusedPartId] : null;
  const wasComplete = useRef(isComplete);
  const [completionPulse, setCompletionPulse] = useState(false);
  const [completionDismissed, setCompletionDismissed] = useState(false);

  useEffect(() => {
    if (isComplete && !wasComplete.current) {
      setCompletionPulse(true);
      setCompletionDismissed(false);
      playSound("complete");

      const timeout = window.setTimeout(() => setCompletionPulse(false), 900);
      wasComplete.current = isComplete;
      return () => window.clearTimeout(timeout);
    }

    wasComplete.current = isComplete;
    if (!isComplete) {
      setCompletionPulse(false);
      setCompletionDismissed(false);
    }
  }, [isComplete]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-slate-900">
      <CustomizePanel open={customizeOpen} onClose={() => setCustomizeOpen(false)} />
      <WeaponViewport
        weapon={weapon}
        fireToken={fireToken}
        isAiming={isAiming}
        aimScreenPosition={aimScreenPosition}
      />
      {completionPulse ? <div className="screen-complete-flash" aria-hidden="true" /> : null}
      {isComplete && !completionDismissed ? (
        <div className="completion-overlay pointer-events-auto" role="status" aria-live="polite">
          <section className={`completion-banner ${completionPulse ? "is-pulsing" : ""}`}>
            <p className="completion-kicker">TOTAL DESTRUCTION 100%</p>
            <h2>COMPLETE!</h2>
            <p className="completion-copy">Target fully busted. Run it back?</p>
            <div className="completion-actions">
              <button
                className="completion-continue-button"
                type="button"
                aria-label="Continue"
                onClick={() => setCompletionDismissed(true)}
              >
                CONTINUE
              </button>
              <button
                className="completion-reset-button"
                type="button"
                aria-label="Reset round"
                onClick={resetRound}
              >
                <RotateCcw size={22} strokeWidth={2.8} />
                <span>RESET ROUND</span>
              </button>
            </div>
          </section>
        </div>
      ) : null}
      <div className="stage-strip pointer-events-auto">
        <div>
          <p className="stage-kicker">STAGE</p>
          <p className="stage-name">{stageLabel[stage]}</p>
          <p className="stage-target">{characterName}</p>
        </div>

        <div className="stage-buttons">
          {STAGES.map((item) => {
            const Icon = stageIcons[item.id];
            const isActive = item.id === stage;
            return (
              <button
                key={item.id}
                className={`hud-icon-button ${isActive ? "is-active" : ""}`}
                type="button"
                aria-label={item.label}
                title={item.label}
                onClick={() => setStage(item.id)}
              >
                <Icon size={18} strokeWidth={2.4} />
              </button>
            );
          })}
        </div>
        <button
          className="refresh-button"
          type="button"
          aria-label="Refresh"
          title="Refresh"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={17} strokeWidth={2.7} />
        </button>
      </div>

      <div className="camera-nudge-controls pointer-events-auto" aria-label="Camera controls">
        <button
          className="camera-nudge-button"
          type="button"
          aria-label="Move camera left"
          title="Move camera left"
          onClick={() => panCamera(-1)}
        >
          <ArrowLeft size={17} strokeWidth={2.8} />
        </button>
        <button
          className="camera-home-button"
          type="button"
          aria-label="Reset camera"
          title="Reset camera"
          onClick={resetCamera}
        >
          <RotateCcw size={17} strokeWidth={2.8} />
        </button>
        <button
          className="camera-nudge-button"
          type="button"
          aria-label="Move camera right"
          title="Move camera right"
          onClick={() => panCamera(1)}
        >
          <ArrowRight size={17} strokeWidth={2.8} />
        </button>
      </div>

      <section className="part-damage-panel pointer-events-auto" aria-label="Body part damage">
        <div className="part-damage-header">
          <span>PART DAMAGE</span>
          <strong>{progress}%</strong>
        </div>
        {focusedPartLabel ? (
          <p className="part-focus-note">{focusedPartLabel} SELECTED</p>
        ) : null}
        <div className="part-damage-list">
          {BODY_PART_IDS.map((partId) => {
            const percent = Math.min(
              100,
              Math.round((damage[partId] / MAX_PART_DAMAGE) * 100),
            );

            return (
              <button
                className={`part-damage-row ${
                  focusedPartId === partId ? "is-active" : ""
                }`}
                key={partId}
                type="button"
                aria-label={`Locate ${bodyPartLabels[partId]}`}
                onClick={() => focusPart(partId)}
              >
                <span className="part-name">{bodyPartLabels[partId]}</span>
                <div className="part-meter" aria-hidden="true">
                  <div className="part-meter-fill" style={{ width: `${percent}%` }} />
                </div>
                <strong className="part-percent">{percent}%</strong>
              </button>
            );
          })}
        </div>
      </section>

      <aside className="tool-sidebar pointer-events-auto">
        <h1 className="tool-title">TOY LOADOUT</h1>
        <div className="tool-list">
          {weapons.map((item) => {
            const Icon = weaponIcons[item.id];
            const isActive = item.id === weapon;

            return (
              <button
                key={item.id}
                className={`tool-card ${isActive ? "is-active" : ""}`}
                type="button"
                aria-label={item.label}
                title={item.label}
                onClick={() => setWeapon(item.id)}
              >
                <span className="tool-icon">
                  {item.image ? (
                    <img className="tool-icon-image" src={item.image} alt="" draggable={false} />
                  ) : (
                    <Icon size={22} strokeWidth={2.8} />
                  )}
                </span>
                <span className="tool-copy">
                  <span className="tool-name">{item.label}</span>
                  <span className="tool-desc">{item.desc}</span>
                </span>
                <span className="tool-key">{item.hotkey}</span>
              </button>
            );
          })}
        </div>

        <button
          className="customize-button"
          type="button"
          onClick={() => setCustomizeOpen(true)}
        >
          CUSTOMIZE CHARACTER
        </button>

        <div className="mini-map">
          <Map size={18} strokeWidth={2.5} />
          <span />
          <span />
          <span />
          <span />
          <i />
        </div>

        <div className={`side-progress ${isComplete ? "is-complete" : ""}`}>
          <div className="progress-label">
            <p>DESTRUCTION PROGRESS</p>
            <strong>{progress}%</strong>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${isComplete ? "is-complete" : ""}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {isComplete ? (
          <button
            className="reset-button"
            type="button"
            aria-label="Reset"
            title="Reset"
            onClick={resetRound}
          >
            <RotateCcw size={21} strokeWidth={2.8} />
            <span>RESET</span>
          </button>
        ) : null}
      </aside>
    </div>
  );
}
