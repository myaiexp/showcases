// Overlay controls for the full view: new poster, plot speed, export, and a one-line hint
import type { Stage } from '../../shared/stage.ts';

export interface UiHandlers {
  fresh(): void;
  save(): void;
  speed(v: number): void;
}

export const SPEEDS = { min: 0.5, max: 4, step: 0.25 };

function button(label: string, cls: string, on: () => void, stage: Stage): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = label;
  b.addEventListener('click', on, { signal: stage.signal });
  return b;
}

export function createUi(stage: Stage, on: UiHandlers): { setSpeed(v: number): void } {
  const bar = document.createElement('div');
  bar.className = 'pp-bar';
  const hint = document.createElement('p');
  hint.className = 'pp-hint';
  hint.textContent = 'Tap a face to change its hatch and replot it.';

  const speed = document.createElement('label');
  speed.className = 'pp-speed';
  const name = document.createElement('span');
  name.textContent = 'Plot speed';
  const range = document.createElement('input');
  range.type = 'range';
  range.min = String(SPEEDS.min);
  range.max = String(SPEEDS.max);
  range.step = String(SPEEDS.step);
  range.value = '1';
  range.addEventListener('input', () => on.speed(Number(range.value)), { signal: stage.signal });
  speed.append(name, range);

  bar.append(hint, button('New poster', 'pp-btn', on.fresh, stage), speed, button('Export SVG', 'pp-btn pp-save', on.save, stage));
  stage.root.append(bar);
  stage.onDispose(() => bar.remove());
  return { setSpeed: (v) => (range.value = String(v)) };
}
