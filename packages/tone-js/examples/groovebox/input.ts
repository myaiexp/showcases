// Groovebox input: pointer, touch and keys on the panel, turned into calls on the actions
import { BASS, SLOTS, TRACKS, type MacroId } from './data.ts';
import { dragDegree, MAX_DEGREE } from './pattern.ts';

export interface Actions {
  /** Starts audio; called synchronously from gestures. */
  unlock(): void;
  togglePlay(): void;
  slot(i: number): void;
  select(track: number): void;
  isOn(track: number, step: number): boolean;
  /** Flips a step and plays it once if it came on. */
  toggleStep(track: number, step: number): void;
  degree(step: number): number;
  setDegree(step: number, degree: number): void;
  toggleMix(track: number, what: 'mute' | 'solo'): void;
  setVol(track: number, db: number): void;
  macro(id: MacroId, n: number): void;
  selected(): number;
}

const cellOf = (t: EventTarget | null): HTMLElement | null => (t instanceof Element ? t.closest<HTMLElement>('.gb-cell') : null);

export function wireInput(root: HTMLElement, a: Actions, signal: AbortSignal): void {
  const opts = { signal };
  let drag: { id: number; y: number; from: number; step: number; moved: boolean; cell: HTMLElement } | null = null;

  // Any gesture may be the one that lets the browser start audio: unlock on each, harmlessly.
  for (const type of ['pointerdown', 'pointerup', 'keydown'] as const) root.addEventListener(type, () => a.unlock(), opts);

  root.addEventListener(
    'pointerdown',
    (e) => {
      if (!(e.target instanceof HTMLInputElement)) root.focus({ preventScroll: true });
      const cell = cellOf(e.target);
      if (!cell || e.button > 0) return;
      const t = Number(cell.dataset.t);
      const s = Number(cell.dataset.s);
      if (t === BASS && a.isOn(t, s)) {
        // A lit bass step: drag it up or down to change its degree; a plain tap turns it off.
        drag = { id: e.pointerId, y: e.clientY, from: a.degree(s), step: s, moved: false, cell };
        cell.setPointerCapture(e.pointerId);
      } else a.toggleStep(t, s);
    },
    opts,
  );
  root.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = drag.y - e.clientY;
      if (Math.abs(dy) > 6) drag.moved = true;
      if (drag.moved) a.setDegree(drag.step, dragDegree(drag.from, dy));
    },
    opts,
  );
  const end = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (e.type === 'pointerup' && !d.moved) a.toggleStep(BASS, d.step);
  };
  root.addEventListener('pointerup', end, opts);
  root.addEventListener('pointercancel', end, opts);

  root.addEventListener(
    'click',
    (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const cell = cellOf(target);
      // Pointer taps were handled on pointerdown; a click with no pointer is Enter or Space.
      if (cell && e.detail === 0) a.toggleStep(Number(cell.dataset.t), Number(cell.dataset.s));
      const b = target?.closest<HTMLElement>('[data-act],[data-slot],[data-tab]');
      if (!b) return;
      if (b.dataset.act === 'play') a.togglePlay();
      else if (b.dataset.act === 'mute' || b.dataset.act === 'solo') a.toggleMix(Number(b.dataset.t), b.dataset.act);
      else if (b.dataset.slot) a.slot(Number(b.dataset.slot));
      else if (b.dataset.tab) a.select(Number(b.dataset.tab));
    },
    opts,
  );
  root.addEventListener(
    'input',
    (e) => {
      const i = e.target;
      if (!(i instanceof HTMLInputElement)) return;
      if (i.dataset.macro) a.macro(i.dataset.macro as MacroId, Number(i.value) / 1000);
      else if (i.dataset.vol) a.setVol(Number(i.dataset.vol), Number(i.value));
    },
    opts,
  );

  root.addEventListener(
    'keydown',
    (e) => {
      if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return;
      const cell = cellOf(e.target);
      if (cell && Number(cell.dataset.t) === BASS && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        // Arrows on a focused bass step change its degree.
        const s = Number(cell.dataset.s);
        a.setDegree(s, Math.max(0, Math.min(MAX_DEGREE, a.degree(s) + (e.key === 'ArrowUp' ? 1 : -1))));
        e.preventDefault();
      } else if (e.code === 'Space' && e.target === root) {
        a.togglePlay();
        e.preventDefault();
      } else if (e.key >= '1' && e.key <= String(SLOTS.length)) a.slot(Number(e.key) - 1);
      else if (e.key === '[' || e.key === ']') a.select((a.selected() + (e.key === ']' ? 1 : -1) + TRACKS.length) % TRACKS.length);
    },
    opts,
  );
}
