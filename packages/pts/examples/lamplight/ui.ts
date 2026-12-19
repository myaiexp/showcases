// Overlay controls for the full view: three lamp chips and "Next room"
import type { Stage } from '../../shared/stage.ts';
import { LAMPS } from './draw.ts';

export interface Ui {
  /** Marks which chip is selected. */
  select(i: number): void;
}

export function createUi(stage: Stage, on: { pick(i: number): void; next(): void }): Ui {
  const bar = document.createElement('div');
  bar.className = 'll-bar';
  const chips = LAMPS.map((lamp, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'll-chip';
    b.style.setProperty('--lamp', lamp.rgb.join(','));
    b.setAttribute('aria-label', `Select the ${lamp.name.toLowerCase()} lamp (key ${i + 1})`);
    b.innerHTML = `<i></i><span>${i + 1}</span>`;
    b.addEventListener('click', () => on.pick(i), { signal: stage.signal });
    bar.append(b);
    return b;
  });
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'll-next';
  next.textContent = 'Next room';
  next.addEventListener('click', () => on.next(), { signal: stage.signal });
  bar.append(next);
  stage.root.append(bar);
  stage.onDispose(() => bar.remove());
  return {
    select(i) {
      chips.forEach((c, k) => c.classList.toggle('on', k === i));
    },
  };
}
