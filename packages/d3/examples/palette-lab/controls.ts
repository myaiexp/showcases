// Palette Lab: segmented controls, preset chips, gamma slider, point chips, code box
import * as d3 from 'd3';
import { hexOf, inGamut, readout, type Hcl } from './scale.ts';

const el = <K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
};

export interface Segmented<T extends string> {
  set(v: T): void;
}

/** A row of mutually exclusive buttons (a radio group). */
export function segmented<T extends string>(
  parent: HTMLElement,
  label: string,
  items: readonly { value: T; label: string }[],
  value: T,
  onPick: (v: T) => void,
): Segmented<T> {
  const wrap = el(parent, 'div', 'pl-field');
  el(wrap, 'span', 'pl-label', label);
  const row = el(wrap, 'div', 'pl-seg');
  row.setAttribute('role', 'radiogroup');
  row.setAttribute('aria-label', label);
  const buttons = items.map((it) => {
    const b = el(row, 'button', 'pl-seg-btn', it.label);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.addEventListener('click', () => onPick(it.value));
    return [it.value, b] as const;
  });
  const set = (v: T): void => buttons.forEach(([k, b]) => b.setAttribute('aria-checked', String(k === v)));
  set(value);
  return { set };
}

export function chips(parent: HTMLElement, names: readonly string[], onPick: (i: number) => void): void {
  names.forEach((n, i) => {
    const b = el(parent, 'button', 'pl-chip', n);
    b.type = 'button';
    b.addEventListener('click', () => onPick(i));
  });
}

export interface GammaSlider {
  set(gamma: number, enabled: boolean): void;
}

const fmt = d3.format('.2f');

export function gammaSlider(parent: HTMLElement, value: number, onInput: (g: number) => void): GammaSlider {
  const wrap = el(parent, 'label', 'pl-field pl-gamma');
  el(wrap, 'span', 'pl-label', 'RGB gamma');
  const row = el(wrap, 'div', 'pl-gamma-row');
  const input = el(row, 'input', 'pl-range');
  Object.assign(input, { type: 'range', min: '0.4', max: '3', step: '0.05', value: String(value) });
  const out = el(row, 'span', 'pl-gamma-out', fmt(value));
  input.addEventListener('input', () => {
    out.textContent = fmt(Number(input.value));
    onInput(Number(input.value));
  });
  return {
    set(gamma, enabled) {
      input.value = String(gamma);
      out.textContent = fmt(gamma);
      input.disabled = !enabled;
      wrap.classList.toggle('off', !enabled);
    },
  };
}

export interface PointChips {
  update(points: Hcl[], sel: number): void;
}

/** One chip per control point: its colour as the scale uses it, and a mark when it was clamped to the gamut. */
export function pointChips(parent: HTMLElement, onSelect: (i: number) => void): PointChips {
  const chipEls = [0, 1, 2].map((i) => {
    const b = el(parent, 'button', 'pl-pt');
    b.type = 'button';
    b.addEventListener('click', () => onSelect(i));
    const sw = el(b, 'span', 'pl-pt-sw');
    const box = el(b, 'span', 'pl-pt-txt');
    const top = el(box, 'span', 'pl-pt-hcl');
    const bottom = el(box, 'span', 'pl-pt-hex');
    return { b, sw, top, bottom };
  });
  return {
    update(points, sel) {
      chipEls.forEach((c, i) => {
        const p = points[i];
        c.b.hidden = !p;
        if (!p) return;
        const ok = inGamut(p);
        c.b.classList.toggle('sel', i === sel);
        c.b.classList.toggle('clamped', !ok);
        c.sw.style.background = hexOf(p);
        c.top.textContent = `${i + 1}  ${hexOf(p)}`;
        c.bottom.textContent = readout(p);
        c.b.title = ok ? '' : 'This colour is outside what a screen can show: the scale uses the nearest displayable one.';
      });
    },
  };
}

export interface CodeBox {
  update(text: string): void;
}

/** A read-only code box with a Copy button; copying fails quietly with a message when the browser refuses. */
export function codeBox(parent: HTMLElement, after: (ms: number, fn: () => void) => void): CodeBox {
  const pre = el(parent, 'pre', 'pl-code');
  pre.tabIndex = 0;
  const code = el(pre, 'code', 'pl-code-text');
  const button = el(parent, 'button', 'pl-copy', 'Copy');
  button.type = 'button';
  const note = el(parent, 'span', 'pl-copy-note');
  note.setAttribute('role', 'status');
  let text = '';
  const say = (msg: string, ok: boolean): void => {
    note.textContent = msg;
    note.classList.toggle('bad', !ok);
    button.textContent = ok ? 'Copied' : 'Copy';
    after(1800, () => {
      note.textContent = '';
      button.textContent = 'Copy';
    });
  };
  button.addEventListener('click', () => {
    const clip = typeof navigator === 'undefined' ? undefined : navigator.clipboard;
    if (!clip) return say('Copying is not allowed here: select the code instead.', false);
    clip.writeText(text).then(
      () => say('Copied to the clipboard', true),
      () => say('Copying is not allowed here: select the code instead.', false),
    );
  });
  return {
    update(t) {
      text = t;
      code.textContent = t;
    },
  };
}
