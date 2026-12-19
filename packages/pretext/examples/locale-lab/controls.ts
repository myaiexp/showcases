// Locale Lab's controls: language chips, width buttons, edge handle
import { LANGS, MAX_SCREEN, MIN_SCREEN, type Lang } from './spec.ts';

export const STEP = 10;

function button(cls: string, parent: HTMLElement, text: string, label?: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = text;
  if (label) b.setAttribute('aria-label', label);
  parent.append(b);
  return b;
}

export type Controls = {
  bar: HTMLElement;
  langs: Map<Lang, HTMLButtonElement>;
  setLang(lang: Lang): void;
  setWidth(px: number): void;
  toggle: HTMLButtonElement;
};

/** Builds the bar above the phone; handlers are wired by the caller through `on`. */
export function buildBar(
  parent: HTMLElement,
  on: { lang(l: Lang): void; step(dir: number): void; audit(): void },
  signal: AbortSignal,
): Controls {
  const bar = document.createElement('div');
  bar.className = 'll-controls';
  const group = document.createElement('div');
  group.className = 'll-langs';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Language');
  bar.append(group);
  const langs = new Map<Lang, HTMLButtonElement>();
  for (const l of LANGS) {
    const b = button('ll-lang', group, l.short, l.name);
    b.addEventListener('click', () => on.lang(l.code), { signal });
    langs.set(l.code, b);
  }
  const width = document.createElement('div');
  width.className = 'll-width';
  bar.append(width);
  const minus = button('ll-step', width, '\u2212', 'Narrower');
  const readout = document.createElement('span');
  readout.className = 'll-readout';
  width.append(readout);
  const plus = button('ll-step', width, '+', 'Wider');
  minus.addEventListener('click', () => on.step(-STEP), { signal });
  plus.addEventListener('click', () => on.step(STEP), { signal });
  const toggle = button('ll-toggle', bar, 'Audit grid');
  toggle.addEventListener('click', on.audit, { signal });
  parent.append(bar);
  return {
    bar,
    langs,
    toggle,
    setLang: (lang) => langs.forEach((b, code) => b.setAttribute('aria-pressed', String(code === lang))),
    setWidth: (px) => {
      readout.textContent = `${px} px`;
      minus.disabled = px <= MIN_SCREEN;
      plus.disabled = px >= MAX_SCREEN;
    },
  };
}

/** The draggable edge: pointer capture, touch-action none, arrow keys; `drag` gets the new screen width. */
export function buildHandle(device: HTMLElement, get: () => number, set: (px: number) => void, signal: AbortSignal): HTMLElement {
  const h = document.createElement('div');
  h.className = 'll-handle';
  h.tabIndex = 0;
  h.setAttribute('role', 'slider');
  h.setAttribute('aria-label', 'Phone width');
  h.setAttribute('aria-valuemin', String(MIN_SCREEN));
  h.setAttribute('aria-valuemax', String(MAX_SCREEN));
  h.append(document.createElement('i'));
  device.append(h);
  let start: { x: number; w: number } | null = null;
  h.addEventListener('pointerdown', (e) => {
    h.setPointerCapture(e.pointerId);
    start = { x: e.clientX, w: get() };
    h.classList.add('drag');
  }, { signal });
  h.addEventListener('pointermove', (e) => {
    // The phone is centred, so its edge follows the finger when the width changes by twice the move.
    if (start) set(Math.round(start.w + 2 * (e.clientX - start.x)));
  }, { signal });
  const end = (): void => {
    start = null;
    h.classList.remove('drag');
  };
  h.addEventListener('pointerup', end, { signal });
  h.addEventListener('pointercancel', end, { signal });
  h.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    set(get() + (e.key === 'ArrowRight' ? STEP : -STEP));
  }, { signal });
  return h;
}
