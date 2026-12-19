// Gravel Rally: shared context and the state the HUD reads
import type { Flow } from '../../shared/game/flow.ts';
import type { Rect } from '../../shared/game/view.ts';
import type { Stage } from '../../shared/stage.ts';

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** The stage's seed: fixed for cards, the day number in the full view. */
  seed: number;
  hud: HudState;
}

/** What the world publishes each frame and the HUD reads; one per mounted game. */
export interface HudState {
  lap: number;
  lapTime: number;
  /** Best lap this race or carried from an earlier one (s), if any. */
  bestLap: number | null;
  /** The last gate or lap crossed: text, whether ahead of the ghost (null: no ghost), when (ms of scene time). */
  split: { text: string; ahead: boolean | null; at: number } | null;
  toast: { text: string; at: number } | null;
  speed: number;
  /** 0..1 how fast, for the gauge. */
  pace: number;
  started: boolean;
  /** Lap times so far, and the race total once the last lap is in. */
  times: number[];
  total: number | null;
  result: { best: number | null; isNew: boolean } | null;
  /** The minimap's box in CSS px, so the HUD can frame it. */
  mini: Rect | null;
  /** True when the round in progress has a human driving. */
  racing: boolean;
}

export function newHudState(): HudState {
  return {
    lap: 0,
    lapTime: 0,
    bestLap: null,
    split: null,
    toast: null,
    speed: 0,
    pace: 0,
    started: false,
    times: [],
    total: null,
    result: null,
    mini: null,
    racing: false,
  };
}
