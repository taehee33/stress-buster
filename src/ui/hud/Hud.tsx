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
import { useEffect, useRef, useState } from "react";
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
import { CustomizePanel } from "../menus/CustomizePanel";

type PlayableTool = {
  kind: "playable";
  id: WeaponId;
  title: string;
  desc: string;
  hotkey: string;
  Icon: typeof Hammer;
};

type LockedTool = {
  kind: "locked";
  title: string;
  desc: string;
  Icon: typeof Hammer;
};

const playableTools: PlayableTool[] = [
  {
    kind: "playable",
    id: "punch",
    title: "HAMMER",
    desc: "plastic impact",
    hotkey: "1",
    Icon: Hammer,
  },
  {
    kind: "playable",
    id: "laser",
    title: "LASER",
    desc: "drag to slice",
    hotkey: "2",
    Icon: Zap,
  },
  {
    kind: "playable",
    id: "chair",
    title: "CHAIR TOSS",
    desc: "throw physics",
    hotkey: "3",
    Icon: Armchair,
  },
  {
    kind: "playable",
    id: "fugun",
    title: "F-U GUN",
    desc: "middle finger",
    hotkey: "4",
    Icon: Crosshair,
  },
  {
    kind: "playable",
    id: "chainsaw",
    title: "CHAINSAW",
    desc: "rapid drag slice",
    hotkey: "5",
    Icon: Wrench,
  },
  {
    kind: "playable",
    id: "termites",
    title: "TERMITES",
    desc: "chewing bug swarm",
    hotkey: "6",
    Icon: Bug,
  },
];

const lockedTools: LockedTool[] = [
  { kind: "locked", title: "RPG-7", desc: "explosive gag", Icon: Crosshair },
];

const stageIcons: Record<StageId, typeof Building2> = {
  office: Building2,
  classroom: GraduationCap,
};

const stageLabel: Record<StageId, string> = {
  office: "OFFICE",
  classroom: "CLASSROOM",
};

const toolCards: Array<PlayableTool | LockedTool> = [...playableTools, ...lockedTools];

const weaponIcons: Record<WeaponId, typeof Hammer> = {
  punch: Hammer,
  laser: Zap,
  chair: Armchair,
  fugun: Crosshair,
  chainsaw: Wrench,
  termites: Bug,
};

const bodyPartLabels: Record<BodyPartId, string> = {
  head: "HEAD",
  torso: "TORSO",
  leftArm: "L ARM",
  rightArm: "R ARM",
  leftLeg: "L LEG",
  rightLeg: "R LEG",
};

const weaponViewLabels: Record<WeaponId, string> = {
  punch: "HAMMER",
  laser: "LASER",
  chair: "CHAIR",
  fugun: "F-U GUN",
  chainsaw: "CHAINSAW",
  termites: "TERMITES",
};

function WeaponViewport({
  weapon,
  fireToken,
  isAiming,
}: {
  weapon: WeaponId;
  fireToken: number;
  isAiming: boolean;
}) {
  return (
    <div className={`weapon-viewport ${isAiming ? "is-aiming" : ""}`} aria-hidden="true">
      <div className="reticle">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className={`fps-weapon fps-weapon-${weapon}`}>
        <span className="weapon-shadow" />
        {fireToken > 0 ? (
          <>
            <span key={`tracer-${fireToken}`} className="weapon-fire-tracer" />
            <span key={`flash-${fireToken}`} className="weapon-fire-flash" />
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
        <span className="weapon-label">{weaponViewLabels[weapon]}</span>
      </div>
    </div>
  );
}

export function Hud() {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const stage = useGameStore((state) => state.stage);
  const weapon = useGameStore((state) => state.weapon);
  const isAiming = useGameStore((state) => state.isAiming);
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
      <WeaponViewport weapon={weapon} fireToken={fireToken} isAiming={isAiming} />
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
          {toolCards.map((item) => {
            const playable = item.kind === "playable";
            const Icon = playable ? weaponIcons[item.id] : item.Icon;
            const isActive = playable && item.id === weapon;

            return (
              <button
                key={item.title}
                className={`tool-card ${isActive ? "is-active" : ""} ${
                  playable ? "" : "is-locked"
                }`}
                type="button"
                aria-label={item.title}
                title={item.title}
                disabled={!playable}
                onClick={() => playable && setWeapon(item.id)}
              >
                <span className="tool-icon">
                  <Icon size={22} strokeWidth={2.8} />
                </span>
                <span className="tool-copy">
                  <span className="tool-name">{item.title}</span>
                  <span className="tool-desc">{item.desc}</span>
                </span>
                {playable ? <span className="tool-key">{item.hotkey}</span> : null}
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
