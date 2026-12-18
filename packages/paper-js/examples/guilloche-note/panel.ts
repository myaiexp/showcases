// The "plate" control panel: sliders for the rosette, ink and denomination choices, and the export button
import type { Stage } from '../../shared/stage.ts';
import { DENOMS, INKS } from './data.ts';
import type { PlateState } from './plate.ts';

export type SliderKey = 'lobes' | 'reach' | 'lines' | 'swell';

interface SliderDef {
  key: SliderKey;
  label: string;
  min: number;
  max: number;
  step: number;
}

const SLIDERS: SliderDef[] = [
  { key: 'lobes', label: 'Lobes', min: 5, max: 13, step: 1 },
  { key: 'reach', label: 'Reach', min: 0.6, max: 2.2, step: 0.05 },
  { key: 'lines', label: 'Lines', min: 10, max: 44, step: 1 },
  { key: 'swell', label: 'Swell', min: 0, max: 1, step: 0.05 },
];

export interface PanelHandlers {
  /** A slider moving: rebuild a draft. */
  input(key: SliderKey, value: number): void;
  /** A slider let go: rebuild in full. */
  change(key: SliderKey, value: number): void;
  ink(index: number): void;
  denom(index: number): void;
  save(): void;
}

export interface Panel {
  /** Picks the side or bottom layout for a canvas this size and returns the room the panel takes there. */
  place(width: number, height: number): { right: number; bottom: number };
  setSaving(busy: boolean): void;
  /** The SVG is ready: the button becomes a real download link, so the next tap is the user's gesture. */
  offer(svg: string): void;
  /** The note changed since the export was prepared: back to the Export button. */
  reset(): void;
}

/** Height reserved under the note when the panel is collapsed to its toggle: a 40px button and its padding. */
const COLLAPSED = 56;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function group(label: string, cls: string): HTMLDivElement {
  const g = el('div', cls);
  g.setAttribute('role', 'group');
  g.setAttribute('aria-label', label);
  return g;
}

export function createPanel(stage: Stage, state: PlateState, on: PanelHandlers): Panel {
  const root = el('aside', 'gn-panel');
  root.setAttribute('aria-label', 'Plate');
  root.append(el('h2', 'gn-title', 'Plate'));
  const toggle = el('button', 'gn-toggle', 'Plate');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => {
    const open = !root.classList.contains('gn-open');
    root.classList.toggle('gn-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  root.append(toggle);
  const body = el('div', 'gn-body');
  root.append(body);

  const rows = el('div', 'gn-rows');
  for (const def of SLIDERS) {
    const row = el('label', 'gn-row');
    const name = el('span', 'gn-name', def.label);
    const out = el('output', 'gn-out');
    const input = el('input', 'gn-range');
    input.type = 'range';
    input.min = String(def.min);
    input.max = String(def.max);
    input.step = String(def.step);
    input.value = String(state[def.key]);
    const show = (): void => {
      out.textContent = def.step < 1 ? Number(input.value).toFixed(2) : input.value;
    };
    show();
    input.addEventListener('input', () => {
      show();
      stage.run(() => on.input(def.key, Number(input.value)));
    });
    input.addEventListener('change', () => stage.run(() => on.change(def.key, Number(input.value))));
    row.append(name, out, input);
    rows.append(row);
  }
  body.append(rows);

  const chips = (label: string, cls: string, count: number, pressed: number, make: (b: HTMLButtonElement, i: number) => void, pick: (i: number) => void): HTMLDivElement => {
    const g = group(label, cls);
    const buttons: HTMLButtonElement[] = [];
    for (let i = 0; i < count; i++) {
      const b = el('button', 'gn-chip');
      b.type = 'button';
      make(b, i);
      b.setAttribute('aria-pressed', String(i === pressed));
      b.addEventListener('click', () => {
        buttons.forEach((o, j) => o.setAttribute('aria-pressed', String(j === i)));
        stage.run(() => pick(i));
      });
      buttons.push(b);
      g.append(b);
    }
    return g;
  };
  body.append(
    chips('Ink', 'gn-chips gn-inks', INKS.length, state.ink, (b, i) => {
      const ink = INKS[i]!;
      b.setAttribute('aria-label', ink.name);
      b.title = ink.name;
      b.style.background = `linear-gradient(135deg, ${ink.a} 50%, ${ink.b} 50%)`;
    }, on.ink),
    chips('Denomination', 'gn-chips gn-denoms', DENOMS.length, state.denom, (b, i) => {
      b.textContent = String(DENOMS[i]!.value);
      b.setAttribute('aria-label', DENOMS[i]!.words.toLowerCase());
    }, on.denom),
  );

  const save = el('button', 'gn-save', 'Export SVG');
  save.type = 'button';
  save.addEventListener('click', () => stage.run(on.save));
  const link = el('a', 'gn-save gn-link', 'Download SVG');
  link.download = 'guilloche-note.svg';
  link.hidden = true;
  let url = '';
  const revoke = (): void => {
    if (url) URL.revokeObjectURL(url);
    url = '';
  };
  stage.onDispose(revoke);
  body.append(save, link, el('p', 'gn-hint', 'Drag a rosette to turn it.'));
  stage.frame.append(root);

  return {
    place(width, height) {
      const side = width >= 720 && height >= 440;
      root.classList.toggle('gn-side', side);
      root.classList.toggle('gn-bottom', !side);
      // Small canvases: the panel folds to its toggle and opens over the lower part of the note.
      return side ? { right: root.offsetWidth + 14, bottom: 0 } : { right: 0, bottom: COLLAPSED };
    },
    setSaving(busy) {
      save.hidden = false;
      link.hidden = true;
      save.disabled = busy;
      save.textContent = busy ? 'Preparing\u2026' : 'Export SVG';
      save.setAttribute('aria-busy', String(busy));
    },
    offer(svg) {
      revoke();
      url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      link.href = url;
      save.hidden = true;
      link.hidden = false;
    },
    reset() {
      save.hidden = false;
      link.hidden = true;
    },
  };
}
