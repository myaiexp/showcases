// The control bar: new landscape, replot and a time-of-day selector
import { TODS, type Tod } from './palette.ts';

export interface Controls {
  el: HTMLElement;
  setTod(tod: Tod): void;
}

export const createControls = (on: { fresh(): void; replot(): void; tod(t: Tod): void }): Controls => {
  const el = document.createElement('div');
  el.className = 'll-bar';
  const btn = (cls: string, label: string, text: string, onClick: () => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  };
  const times = document.createElement('div');
  times.className = 'll-times';
  times.setAttribute('role', 'group');
  times.setAttribute('aria-label', 'Time of day');
  const chips = TODS.map((t) => btn('ll-chip', `Time of day: ${t}`, t, () => on.tod(t)));
  times.append(...chips);
  el.append(
    btn('ll-new', 'New landscape (N)', 'New landscape', () => on.fresh()),
    times,
    btn('ll-replot', 'Replot from blank (R)', 'Replot', () => on.replot()),
  );
  return { el, setTod: (tod) => chips.forEach((c, i) => c.setAttribute('aria-pressed', String(TODS[i] === tod))) };
};
