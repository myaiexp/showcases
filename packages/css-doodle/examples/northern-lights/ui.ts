// Overlay controls: intensity chips and a replant button (full view only)
import { LEVELS, type Level } from './sky.ts';

export interface Controls {
  setLevel(level: Level): void;
}

const LABEL: Record<Level, string> = { quiet: 'Quiet', active: 'Active', storm: 'Storm' };

export function createControls(
  root: HTMLElement,
  level: Level,
  on: { level(l: Level): void; replant(): void },
  signal: AbortSignal,
): Controls {
  const bar = document.createElement('div');
  bar.className = 'nl-bar';
  const chips = new Map<Level, HTMLButtonElement>();
  const mark = (l: Level): void => {
    for (const [k, b] of chips) b.setAttribute('aria-pressed', String(k === l));
  };
  for (const l of LEVELS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'nl-chip';
    b.textContent = LABEL[l];
    b.addEventListener('click', () => on.level(l), { signal });
    chips.set(l, b);
    bar.append(b);
  }
  const plant = document.createElement('button');
  plant.type = 'button';
  plant.className = 'nl-chip nl-plant';
  plant.textContent = 'Replant trees';
  plant.addEventListener('click', () => on.replant(), { signal });
  bar.append(plant);
  const hint = document.createElement('p');
  hint.className = 'nl-hint';
  hint.textContent = 'Drag across the sky to steer the curtains';
  root.append(hint, bar);
  mark(level);
  return { setLevel: mark };
}
