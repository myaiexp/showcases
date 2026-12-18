// The sign rig: tubes, the 12-tube cap, power, and the draw-on and flicker animations
import paper from 'paper';
import { buildTube, createLayers, destroyTube, setDraw, setLevel, type Tube } from './tube.ts';

export const MAX_TUBES = 12;
const DRAW_MS = 620;

/** Brightness over time for a tube that strikes (flicker on), settles at 1. */
const STRIKE = [0.9, 0.15, 0, 0.7, 0.1, 1, 0.45, 1, 0.8, 1, 1];
/** Power off: one stutter, then dark. */
const FADE = [0.6, 1, 0.3, 0];
/** A tube that hums unevenly for a moment while the sign is on. */
const HUM = [1, 0.45, 1, 0.7, 1];

interface Anim {
  tube: Tube;
  t0: number;
  /** Applies the state at `ms` after the start; true when finished. */
  step(ms: number): boolean;
}

export interface Rig {
  readonly count: number;
  readonly lit: boolean;
  add(src: paper.Path, color: number, opts?: { drawOn?: boolean }): Tube;
  undo(): void;
  clear(): void;
  power(on: boolean): void;
  /** Call from view.onFrame with the frame's delta in seconds. */
  update(delta: number): void;
  /** `fn` runs after every change to the count or the power. */
  listen(fn: () => void): void;
}

const ease = (x: number): number => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

function pattern(levels: readonly number[], stepMs: number): { len: number; at(ms: number): number } {
  return {
    len: levels.length * stepMs,
    at: (ms) => levels[Math.min(levels.length - 1, Math.floor(ms / stepMs))]!,
  };
}

export function createRig(blur: number): Rig {
  const layers = createLayers();
  const tubes: Tube[] = [];
  let anims: Anim[] = [];
  let clock = 0;
  let humAt = 7000;
  let lit = false;
  const listeners: (() => void)[] = [];
  const changed = (): void => listeners.forEach((fn) => fn());

  /** Starts `step` for a tube `delay` ms from now, replacing whatever that tube was doing. */
  const play = (tube: Tube, delay: number, step: Anim['step']): void => {
    anims = anims.filter((a) => a.tube !== tube);
    anims.push({ tube, t0: clock + delay, step });
  };
  const blink = (levels: readonly number[], stepMs: number, last: number) => (tube: Tube) => {
    const p = pattern(levels, stepMs);
    return (ms: number): boolean => {
      const done = ms >= p.len;
      setLevel(tube, done ? last : p.at(ms));
      return done;
    };
  };
  const remove = (tube: Tube): void => {
    tubes.splice(tubes.indexOf(tube), 1);
    anims = anims.filter((a) => a.tube !== tube);
    destroyTube(tube);
  };

  const rig: Rig = {
    get count() {
      return tubes.length;
    },
    get lit() {
      return lit;
    },
    add(src, color, opts = {}) {
      // The oldest tube goes here, in the input handler: never inside a frame or tween callback.
      while (tubes.length >= MAX_TUBES) remove(tubes[0]!);
      const tube = buildTube(layers, src, color, blur);
      tubes.push(tube);
      if (lit && opts.drawOn) {
        const settle = pattern(STRIKE, 50);
        setDraw(tube, 0);
        play(tube, 0, (ms) => {
          if (ms < DRAW_MS) {
            setDraw(tube, ease(ms / DRAW_MS));
            setLevel(tube, 1);
            return false;
          }
          setDraw(tube, 1);
          setLevel(tube, settle.at(ms - DRAW_MS));
          return ms - DRAW_MS >= settle.len;
        });
        anims[anims.length - 1]!.step(0);
      } else if (lit) {
        setLevel(tube, 1);
      }
      changed();
      return tube;
    },
    undo() {
      const last = tubes[tubes.length - 1];
      if (last) remove(last);
      changed();
    },
    clear() {
      for (const t of tubes.slice()) remove(t);
      changed();
    },
    power(on) {
      lit = on;
      tubes.forEach((tube, i) => {
        const run = on ? blink(STRIKE, 40 + (i % 4) * 12, 1)(tube) : blink(FADE, 55, 0)(tube);
        play(tube, i * (on ? 150 : 45), run);
        setDraw(tube, 1);
      });
      changed();
    },
    update(delta) {
      clock += delta * 1000;
      if (anims.length) {
        anims = anims.filter((a) => {
          const ms = clock - a.t0;
          if (a.tube.dead) return false;
          return ms < 0 || !a.step(ms);
        });
      } else if (lit && tubes.length && clock > humAt) {
        const tube = tubes[Math.floor(Math.random() * tubes.length)]!;
        play(tube, 0, blink(HUM, 70, 1)(tube));
        humAt = clock + 5000 + Math.random() * 6000;
      }
    },
    listen(fn) {
      listeners.push(fn);
    },
  };
  return rig;
}
