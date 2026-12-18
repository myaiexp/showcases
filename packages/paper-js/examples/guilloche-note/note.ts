// The note's controller: staged first build, draft and full rebuilds, hero-line engraving, layout
import paper from 'paper';
import type { Quality } from './curves.ts';
import { createPlate, DEFAULT_STATE, type Plate, type PlateState } from './plate.ts';
import { engrave, pendingHeroes } from './rosette.ts';
import type { Stage } from '../../shared/stage.ts';

/** Quiet time with no slider, drag or press before a hero line is engraved: each outline costs a few hundred ms. */
const QUIET = 700;
/** Gap after a step, so the frames between outlines are free. */
const GAP = 250;

export interface Note {
  plate: Plate;
  /** Fits the note into the canvas minus the room a panel takes. */
  layout(room: { right: number; bottom: number }): void;
  /** Rebuilds the rosettes at draft resolution, at most once per frame however often it is asked. */
  draft(): void;
  /** Rebuilds the rosettes now at `quality` (the preview's loop uses draft; sliders use full on release). */
  rebuild(quality: Quality): void;
  /** Records pointer or slider activity: engraving waits for quiet. */
  activity(): void;
  fontsReady(): void;
  setInk(index: number): void;
  setDenom(index: number): void;
}

export function createNote(stage: Stage, scope: paper.PaperScope, state: Partial<PlateState> = {}): Note {
  const plate = createPlate({ ...DEFAULT_STATE, ...state });
  let frame = 0;
  let cancelEngrave: (() => void) | null = null;
  let fonts = false;
  let lastActivity = performance.now();
  let cancelNumerals: (() => void) | null = null;

  stage.onDispose(() => {
    if (frame) cancelAnimationFrame(frame);
  });

  const stopEngraving = (): void => {
    cancelEngrave?.();
    cancelEngrave = null;
  };

  /**
   * Gives the hero lines their stroke profiles one per step, big rosette first, only after QUIET ms
   * without activity and when the browser is idle. Touch screens engrave the big rosette's lines only.
   */
  const engraveHeroes = (): void => {
    stopEngraving();
    if (stage.preview || plate.state.swell < 0.02) return;
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const queue = [...pendingHeroes(plate.big), ...(coarse ? [] : pendingHeroes(plate.small))];
    let cancelTimer: (() => void) | null = null;
    let idle = 0;
    const arm = (ms: number): void => {
      cancelTimer = stage.after(ms, tick);
    };
    const tick = (): void => {
      cancelTimer = null;
      const quiet = performance.now() - lastActivity;
      if (quiet < QUIET) return arm(QUIET - quiet + 20);
      if (typeof requestIdleCallback !== 'function') return step();
      idle = requestIdleCallback(() => {
        idle = 0;
        if (!stage.disposed) stage.run(step);
      }, { timeout: 1500 });
    };
    const step = (): void => {
      if (performance.now() - lastActivity < QUIET) return arm(QUIET);
      const path = queue.shift();
      if (!path) return;
      engrave(path, plate.state.swell);
      void path.strokeBounds; // compute the outline now, not in the next draw
      if (queue.length) arm(GAP);
    };
    cancelEngrave = () => {
      cancelTimer?.();
      if (idle && typeof cancelIdleCallback === 'function') cancelIdleCallback(idle);
      idle = 0;
    };
    arm(QUIET);
  };

  const rebuild = (quality: Quality): void => {
    lastActivity = performance.now();
    stopEngraving();
    if (quality === 'full' && frame) {
      cancelAnimationFrame(frame); // a draft still waiting for its frame would paint over this one
      frame = 0;
    }
    plate.rosettes(quality);
    if (quality === 'full') engraveHeroes();
  };

  const layout: Note['layout'] = (r) => {
    const b = scope.view.bounds;
    const m = stage.preview ? 10 : 14;
    const area = new paper.Rectangle(b.x + m, b.y + m, Math.max(60, b.width - r.right - 2 * m), Math.max(40, b.height - r.bottom - 2 * m));
    plate.layout(area, b, stage.preview ? 10 : 26);
  };

  // First paint: the engraving and rosettes at once, the numerals one step later (building them costs ~100 ms).
  plate.fixed('full');
  plate.rosettes(stage.preview ? 'draft' : 'full');
  stage.after(30, () => {
    plate.numerals();
    engraveHeroes();
  });

  return {
    plate,
    layout,
    rebuild,
    activity() {
      lastActivity = performance.now();
    },
    draft() {
      lastActivity = performance.now();
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!stage.disposed) stage.run(() => rebuild('draft'));
      });
    },
    fontsReady() {
      fonts = true;
      plate.lettering();
    },
    setInk(index) {
      plate.state.ink = index;
      stopEngraving();
      plate.fixed('full'); // lays the lettering again once the fonts are in
      plate.rosettes('full');
      engraveHeroes();
    },
    setDenom(index) {
      plate.state.denom = index;
      cancelNumerals?.();
      stopEngraving();
      cancelNumerals = stage.after(0, () => {
        cancelNumerals = null;
        plate.numerals();
        if (fonts) plate.lettering();
        engraveHeroes();
      });
    },
  };
}
