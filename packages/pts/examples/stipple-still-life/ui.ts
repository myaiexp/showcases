// Overlay controls for the full view: Arrange, Cells and Orbit light, styled as a print shop's tray
import type { Stage } from '../../shared/stage.ts';

export interface Ui {
  /** True while the pointer or a touch is on the control strip, so the stage ignores it. */
  contains(target: EventTarget | null): boolean;
  setArrangement(name: string): void;
  setCells(on: boolean): void;
  setOrbit(on: boolean): void;
}

export function createUi(stage: Stage, on: { arrange(): void; cells(): void; orbit(): void }): Ui {
  const bar = document.createElement('div');
  bar.className = 'ss-bar';
  const make = (label: string, key: string, click: () => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ss-btn';
    b.title = `${label} (${key})`;
    b.innerHTML = `<span class="ss-label">${label}</span><kbd>${key}</kbd>`;
    b.addEventListener('click', () => click(), { signal: stage.signal });
    bar.append(b);
    return b;
  };
  const arrange = make('Arrange', 'A', on.arrange);
  const cells = make('Cells', 'C', on.cells);
  const orbit = make('Orbit light', 'O', on.orbit);
  cells.setAttribute('aria-pressed', 'false');
  orbit.setAttribute('aria-pressed', 'true');
  const tip = document.createElement('div');
  tip.className = 'ss-tip';
  tip.textContent = 'Drag to move the lamp';
  stage.root.append(bar, tip);
  stage.onDispose(() => {
    bar.remove();
    tip.remove();
  });
  return {
    contains: (t) => t instanceof Node && bar.contains(t),
    setArrangement(name) {
      arrange.querySelector('.ss-label')!.textContent = `Arrange: ${name}`;
    },
    setCells: (v) => cells.setAttribute('aria-pressed', String(v)),
    setOrbit(v) {
      orbit.setAttribute('aria-pressed', String(v));
      tip.classList.toggle('gone', !v);
    },
  };
}
