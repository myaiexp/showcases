// Small World: the rewiring slider (log scale) and the ring / force switch
import { SLIDER_MAX, fmtP, sliderScale } from './data.ts';
import type { Mode } from './view-net.ts';

export interface ControlState {
  p: number;
  rewired: number;
  links: number;
  mode: Mode;
}

export interface Controls {
  sync(state: ControlState): void;
}

export interface ControlHandlers {
  p(p: number): void;
  mode(mode: Mode): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.append(e);
  return e;
}

export function buildControls(parent: HTMLElement, on: ControlHandlers): Controls {
  const wrap = el('div', 'sw-controls', parent);
  const slider = el('label', 'sw-slider', wrap);
  const head = el('span', 'sw-slider-head', slider);
  const name = el('span', 'sw-slider-name', head);
  name.textContent = 'Rewiring';
  const value = el('b', 'sw-slider-value', head);
  const long = el('span', 'sw-val-long', value);
  const short = el('span', 'sw-val-short', value);
  const input = el('input', 'sw-range', slider);
  input.type = 'range';
  input.min = '0';
  input.max = String(SLIDER_MAX);
  input.step = '1';
  input.setAttribute('aria-label', 'Rewiring probability, log scale');
  input.addEventListener('input', () => on.p(sliderScale.invert(Number(input.value))));

  const seg = el('div', 'sw-seg', wrap);
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', 'Layout');
  const buttons = (['ring', 'force'] as const).map((mode) => {
    const b = el('button', 'sw-seg-btn', seg);
    b.type = 'button';
    b.textContent = mode === 'ring' ? 'Ring' : 'Force';
    b.addEventListener('click', () => on.mode(mode));
    return { mode, b };
  });

  return {
    sync(s) {
      const pos = Math.round(sliderScale(s.p));
      if (Number(input.value) !== pos) input.value = String(pos);
      input.style.setProperty('--fill', `${(pos / SLIDER_MAX) * 100}%`);
      long.textContent = `p = ${fmtP(s.p)}, ${s.rewired} of ${s.links} links moved`;
      short.textContent = `p ${fmtP(s.p)} · ${s.rewired} moved`;
      for (const { mode, b } of buttons) b.setAttribute('aria-pressed', String(mode === s.mode));
    },
  };
}
