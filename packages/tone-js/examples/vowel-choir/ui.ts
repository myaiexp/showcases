// The chord bar: six pads you hold to sing and an Auto button, as real buttons under the canvas
import { CHORDS } from './data.ts';

export interface BarHandlers {
  /** A pad went down (`down`) or up; `src` names the finger or key so two holds never mix. */
  pad(pad: number, down: boolean, src: string): void;
  auto(): void;
}

export interface Bar {
  /** Lights the pads in `active`. */
  setActive(active: ReadonlySet<number>): void;
  setAuto(on: boolean): void;
}

export function createBar(root: HTMLElement, signal: AbortSignal, h: BarHandlers): Bar {
  const bar = document.createElement('div');
  bar.className = 'vc-bar';
  const pads: HTMLButtonElement[] = CHORDS.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vc-pad';
    b.title = `${c.name} (key ${i + 1})`;
    const name = document.createElement('span');
    name.className = 'vc-pad-name';
    name.textContent = c.name;
    const key = document.createElement('span');
    key.className = 'vc-pad-key';
    key.textContent = String(i + 1);
    b.append(name, key);
    const up = (e: PointerEvent): void => h.pad(i, false, `p${e.pointerId}`);
    b.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try {
        b.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that already ended cannot be captured.
      }
      h.pad(i, true, `p${e.pointerId}`);
    }, { signal });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) b.addEventListener(t, up, { signal });
    // Only a keyboard activation arrives as a click with detail 0; pointers are handled above.
    b.addEventListener('click', (e) => {
      if (e.detail !== 0) return;
      h.pad(i, true, 'k');
      h.pad(i, false, 'k');
    }, { signal });
    return b;
  });

  const auto = document.createElement('button');
  auto.type = 'button';
  auto.className = 'vc-auto';
  auto.title = 'Auto: sing the progression (Space)';
  auto.textContent = 'Auto';
  auto.addEventListener('click', () => h.auto(), { signal });

  const row = document.createElement('div');
  row.className = 'vc-pads';
  row.append(...pads);
  bar.append(row, auto);
  root.append(bar);
  return {
    setActive: (active) => pads.forEach((b, i) => b.classList.toggle('vc-on', active.has(i))),
    setAuto: (on) => {
      auto.classList.toggle('vc-on', on);
      auto.setAttribute('aria-pressed', String(on));
    },
  };
}
