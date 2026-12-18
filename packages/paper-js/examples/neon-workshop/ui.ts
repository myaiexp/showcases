// Overlay controls for the full view: power switch, colour swatches, undo, clear
import type { Stage } from '../../shared/stage.ts';
import { MAX_TUBES } from './rig.ts';
import { NEON } from './tube.ts';

export interface Ui {
  /** Syncs the switch, the counter and the buttons with the rig. */
  update(state: { lit: boolean; count: number }): void;
  /** Hides the "drag on the wall" line once the reader has drawn. */
  drawn(): void;
  /** Height the bar takes from the canvas bottom, in CSS px (measured). */
  height(): number;
}

interface Handlers {
  power(on: boolean): void;
  color(i: number): void;
  undo(): void;
  clear(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  return e;
}

function button(cls: string, text: string, label: string): HTMLButtonElement {
  const b = el('button', cls, text);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  return b;
}

export function createUi(stage: Stage, initial: number, on: Handlers): Ui {
  const bar = el('div', 'nw-bar');
  const power = button('nw-power', '', 'Sign power');
  power.append(el('span', 'nw-led'), el('span', 'nw-power-text', 'Power'));
  power.setAttribute('aria-pressed', 'false');
  let lit = false;
  power.addEventListener('click', () => stage.run(() => on.power(!lit)));

  const swatches = el('div', 'nw-swatches');
  swatches.setAttribute('role', 'radiogroup');
  swatches.setAttribute('aria-label', 'Tube colour');
  const dots = NEON.map((c, i) => {
    const b = button('nw-swatch', '', c.name);
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(i === initial));
    b.style.setProperty('--tube', c.hex);
    b.append(el('span', 'nw-dot'));
    b.addEventListener('click', () =>
      stage.run(() => {
        for (const o of dots) o.setAttribute('aria-checked', String(o === b));
        on.color(i);
      }),
    );
    swatches.append(b);
    return b;
  });

  const undo = button('nw-btn', 'Undo', 'Remove the last tube');
  undo.addEventListener('click', () => stage.run(on.undo));
  const clear = button('nw-btn', 'Clear', 'Remove every tube');
  clear.addEventListener('click', () => stage.run(on.clear));
  const count = el('span', 'nw-count');
  count.setAttribute('aria-live', 'off');

  const hint = el('div', 'nw-hint', 'Drag on the wall to bend a tube');
  bar.append(power, swatches, undo, clear, count);
  stage.frame.append(hint, bar);

  return {
    update(state) {
      lit = state.lit;
      power.setAttribute('aria-pressed', String(lit));
      power.classList.toggle('nw-on', lit);
      undo.disabled = clear.disabled = state.count === 0;
      count.textContent = `${state.count}/${MAX_TUBES}`;
    },
    height: () => bar.offsetHeight + 20,
    drawn() {
      hint.classList.add('nw-hidden');
    },
  };
}
