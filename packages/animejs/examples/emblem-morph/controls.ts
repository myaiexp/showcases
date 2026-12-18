// The control bar: prev/next arrows, one chip per emblem, and a redraw button
import { EMBLEMS } from './emblems.ts';

export interface Controls {
  el: HTMLElement;
  setActive(index: number): void;
}

export const createControls = (on: { pick(i: number): void; step(dir: 1 | -1): void; redraw(): void }): Controls => {
  const el = document.createElement('div');
  el.className = 'em-bar';
  const btn = (cls: string, label: string, text: string, onClick: () => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  };
  const chips = EMBLEMS.map((e, i) => btn('em-chip', `Morph to ${e.title}`, e.name, () => on.pick(i)));
  const row = document.createElement('div');
  row.className = 'em-chips';
  row.append(...chips);
  el.append(
    btn('em-arrow', 'Previous emblem', '\u2039', () => on.step(-1)),
    row,
    btn('em-arrow', 'Next emblem', '\u203A', () => on.step(1)),
    btn('em-redraw', 'Redraw the line work', 'Redraw', () => on.redraw()),
  );
  return {
    el,
    setActive: (index) =>
      chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === index))),
  };
};
