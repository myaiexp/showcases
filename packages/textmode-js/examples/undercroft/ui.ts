// Overlay controls for the full view: a d-pad for touch screens and the autopilot's hint
import type { Stage } from '../../shared/stage.ts';

export interface Ui {
  /** Shows or hides the line that says the autopilot is playing. */
  hint(on: boolean): void;
}

const PAD: [string, string, number, number][] = [
  ['up', '▲', 0, -1],
  ['left', '◄', -1, 0],
  ['wait', '●', 0, 0],
  ['right', '►', 1, 0],
  ['down', '▼', 0, 1],
];

/** Builds the overlay in `stage.root`. `press` takes a step now; `hold` follows a pressed direction until it ends. */
export function createUi(stage: Stage, press: (dx: number, dy: number) => void, hold: (dir: { x: number; y: number } | null) => void): Ui {
  const hintEl = document.createElement('div');
  hintEl.className = 'uc-hint';
  hintEl.textContent = 'The torch walks itself. Click, tap or press a key to take over.';
  const pad = document.createElement('div');
  pad.className = 'uc-pad';
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', 'Move');
  for (const [name, label, dx, dy] of PAD) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `uc-key uc-${name}`;
    b.textContent = label;
    b.setAttribute('aria-label', name === 'wait' ? 'Wait a turn' : `Step ${name}`);
    const signal = stage.signal;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      press(dx, dy);
      if (dx || dy) hold({ x: dx, y: dy });
    }, { signal });
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) b.addEventListener(end, () => hold(null), { signal });
    pad.append(b);
  }
  stage.root.append(hintEl, pad);
  return {
    hint: (on) => hintEl.classList.toggle('on', on),
  };
}
