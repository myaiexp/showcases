// Tile showroom: the overlay controls (layout and glaze chips, grout slider, reshuffle)
import type { ShowcaseStage } from '../../shared/showcase-stage.ts';
import { GLAZES, GROUT_MAX, LAYOUTS, type ShowroomState } from './glaze.ts';

export interface Controls {
  /** Marks the chips and the slider to match the state. */
  sync(): void;
}

export interface Handlers {
  change(): void;
  reshuffle(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function createControls(stage: ShowcaseStage, state: ShowroomState, on: Handlers): Controls {
  const signal = stage.signal;
  const bar = el('div', 'sr-bar');
  const toggle = el('button', 'sr-chip sr-toggle', 'Choose tiles');
  toggle.type = 'button';
  const panel = el('div', 'sr-panel');
  const chips = new Map<HTMLElement, () => boolean>();

  const group = (title: string): HTMLElement => {
    const g = el('div', 'sr-group');
    g.append(el('span', 'sr-label', title));
    panel.append(g);
    return g;
  };
  const chip = (parent: HTMLElement, text: string, on_: () => boolean, pick: () => void): HTMLButtonElement => {
    const b = el('button', 'sr-chip', text);
    b.type = 'button';
    b.addEventListener('click', pick, { signal });
    chips.set(b, on_);
    parent.append(b);
    return b;
  };

  const layouts = group('Layout');
  for (const l of LAYOUTS) {
    chip(layouts, l.label, () => state.layout === l.id, () => {
      state.layout = l.id;
      on.change();
    });
  }

  const glazes = group('Glaze');
  for (const g of GLAZES) {
    const b = chip(glazes, g.label, () => state.glaze === g.id, () => {
      state.glaze = g.id;
      on.change();
    });
    const dots = el('i', 'sr-dots');
    dots.style.setProperty('--a', g.tiles[0]!);
    dots.style.setProperty('--b', g.tiles[2]!);
    dots.style.setProperty('--c', g.alt[0]!);
    b.prepend(dots);
  }

  const grout = group('Grout');
  const slider = el('input', 'sr-range');
  slider.type = 'range';
  slider.min = '0';
  slider.max = String(GROUT_MAX);
  slider.step = '0.01';
  slider.setAttribute('aria-label', 'Grout width');
  slider.addEventListener(
    'input',
    () => {
      state.grout = Number(slider.value);
      on.change();
    },
    { signal },
  );
  const reshuffle = el('button', 'sr-chip sr-shuffle', 'Reshuffle');
  reshuffle.type = 'button';
  reshuffle.addEventListener('click', () => on.reshuffle(), { signal });
  grout.append(slider, reshuffle);

  toggle.addEventListener(
    'click',
    () => {
      const open = stage.root.classList.toggle('sr-open');
      toggle.setAttribute('aria-expanded', String(open));
    },
    { signal },
  );
  toggle.setAttribute('aria-expanded', 'false');

  bar.append(toggle, panel);
  stage.root.append(bar);
  stage.onDispose(() => bar.remove());

  return {
    sync() {
      for (const [b, isOn] of chips) b.setAttribute('aria-pressed', String(isOn()));
      slider.value = String(state.grout);
    },
  };
}
