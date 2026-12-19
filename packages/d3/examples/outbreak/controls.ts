// The panel's own controls: two sliders, a tap-mode switch, Start and Reset
import { hintFor, type TapMode } from './data.ts';
import type { Phase } from './run.ts';

export interface Handlers {
  r0(value: number): void;
  coverage(share: number): void;
  mode(mode: TapMode): void;
  start(): void;
  reset(): void;
}

export interface Controls {
  /** Shows the model's state: slider values, which buttons work, the hint under them. */
  sync(s: { phase: Phase; r0: number; coverage: number; mode: TapMode; blocked?: boolean }): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** The filled part of the track follows the value. */
function paint(input: HTMLInputElement): void {
  const share = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min));
  input.style.setProperty('--fill', `${(share * 100).toFixed(1)}%`);
}

function slider(label: string, cls: string, min: number, max: number, step: number, onInput: (v: number) => void) {
  const wrap = el('label', `ob-slider ${cls}`);
  const head = el('span', 'ob-slider-head');
  const name = el('span', 'ob-slider-name', label);
  const value = el('b', 'ob-slider-value');
  head.append(name, value);
  const input = el('input', 'ob-range');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.addEventListener('input', () => {
    paint(input);
    onInput(Number(input.value));
  });
  wrap.append(head, input);
  return { wrap, input, value };
}

export function buildControls(parent: HTMLElement, on: Handlers): Controls {
  const box = el('div', 'ob-controls');
  const r0 = slider('Contagiousness', 'ob-r0', 0.8, 5, 0.1, on.r0);
  const cov = slider('Vaccinated', 'ob-cov', 0, 95, 1, (v) => on.coverage(v / 100));
  const sliders = el('div', 'ob-sliders');
  sliders.append(r0.wrap, cov.wrap);

  const row = el('div', 'ob-row');
  const seg = el('div', 'ob-seg');
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', 'Tapping a person');
  const modes = (['vaccinate', 'infect'] as const).map((m) => {
    const b = el('button', 'ob-seg-btn', m === 'vaccinate' ? 'Vaccinate' : 'Infect');
    b.type = 'button';
    b.addEventListener('click', () => on.mode(m));
    return { m, b };
  });
  seg.append(el('span', 'ob-seg-lab', 'Tap to'), ...modes.map((d) => d.b));
  const start = el('button', 'ob-btn ob-go', 'Start outbreak');
  const reset = el('button', 'ob-btn ob-reset', 'Reset');
  start.type = reset.type = 'button';
  start.addEventListener('click', on.start);
  reset.addEventListener('click', on.reset);
  row.append(seg, start, reset);

  const hint = el('p', 'ob-hint');
  box.append(sliders, row, hint);
  parent.append(box);

  return {
    sync({ phase, r0: r, coverage, mode, blocked }) {
      r0.input.value = String(r);
      r0.value.textContent = `R\u2080 ${r.toFixed(1)}`;
      cov.input.value = String(Math.round(coverage * 100));
      paint(r0.input);
      paint(cov.input);
      cov.value.textContent = `${Math.round(coverage * 100)}%`;
      cov.input.disabled = phase === 'running';
      const shown: TapMode = phase === 'idle' ? mode : 'infect';
      for (const { m, b } of modes) {
        b.setAttribute('aria-pressed', String(m === shown));
        b.disabled = phase !== 'idle' && m === 'vaccinate';
      }
      start.disabled = phase !== 'idle';
      reset.disabled = phase === 'idle';
      hint.textContent = blocked ? "Vaccinated people can't be infected. Tap someone else." : hintFor(phase, shown);
    },
  };
}
