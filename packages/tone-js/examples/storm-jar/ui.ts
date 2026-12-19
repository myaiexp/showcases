// Storm Jar's controls: the intensity dial with its reading, a Strike button and the first-touch hint
import { clamp01, intensityWord, thunderProbability } from './weather.ts';

export const STEP = 0.05;
const DIAL_DRAG = 120; // pixels of vertical drag for the whole dial

export interface Ui {
  /** Shows intensity `i` on the dial and its reading. */
  show(i: number): void;
  /** Fades the first-touch hint out for good. */
  dismissHint(): void;
}

export interface UiHandlers {
  /** The dial was dragged to `i`. */
  set(i: number): void;
  /** A press began on the dial or the button: unlock audio here. */
  wake(): void;
  /** Throw a bolt at a random spot. */
  strike(): void;
  value(): number;
}

const el = (tag: string, cls: string, text?: string): HTMLElement => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** Builds the bar and hint into `root`. */
export function createUi(root: HTMLElement, signal: AbortSignal, h: UiHandlers): Ui {
  const hint = el('div', 'sj-hint');
  hint.append(el('p', 'sj-hint-title', 'A storm in a jar'), el('p', 'sj-hint-sub', 'Tap the sky for lightning. Drag up or down to turn the weather.'));

  const bar = el('div', 'sj-bar');
  const dial = el('div', 'sj-dial');
  dial.setAttribute('role', 'slider');
  dial.setAttribute('aria-label', 'Intensity');
  dial.setAttribute('aria-valuemin', '0');
  dial.setAttribute('aria-valuemax', '100');
  dial.tabIndex = 0;
  const needle = el('div', 'sj-needle');
  dial.append(needle);
  const read = el('div', 'sj-read');
  const word = el('span', 'sj-word');
  const sub = el('span', 'sj-sub');
  read.append(el('span', 'sj-k', 'Intensity'), word, sub);
  const btn = el('button', 'sj-strike', 'Strike') as HTMLButtonElement;
  btn.type = 'button';
  btn.title = 'Throw a bolt (key L)';
  bar.append(dial, read, btn);
  root.append(hint, bar);

  let from: { y: number; i: number; id: number } | null = null;
  const opts = { signal };
  dial.addEventListener('pointerdown', (e) => {
    if (from) return;
    e.preventDefault();
    h.wake();
    from = { y: e.clientY, i: h.value(), id: e.pointerId };
    try {
      dial.setPointerCapture(e.pointerId);
    } catch {
      // The pointer already ended; the drag simply never starts.
    }
  }, opts);
  dial.addEventListener('pointermove', (e) => {
    if (from && e.pointerId === from.id) h.set(clamp01(from.i + (from.y - e.clientY) / DIAL_DRAG));
  }, opts);
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) dial.addEventListener(t, () => void (from = null), opts);
  btn.addEventListener('click', () => {
    h.wake();
    h.strike();
  }, opts);

  return {
    show(i) {
      needle.style.transform = `rotate(${(i * 270 - 135).toFixed(1)}deg)`;
      dial.style.setProperty('--p', i.toFixed(3));
      dial.setAttribute('aria-valuenow', String(Math.round(i * 100)));
      word.textContent = intensityWord(i);
      const t = thunderProbability(i);
      sub.textContent = t > 0 ? `thunder ${Math.round(t * 100)}% a bar` : 'too calm for thunder';
    },
    dismissHint: () => hint.classList.add('sj-gone'),
  };
}
