// Side-panel rows for the full view: sliders, colours, toggles, selects, buttons
import { h } from '@/ui/dom.ts';
import * as core from '@/ui/controls.ts';

const fmt = (v: number, step: number): string => (step >= 1 ? String(Math.round(v)) : v.toFixed(step >= 0.1 ? 1 : 2));

export function heading(panel: HTMLElement, text: string): void {
  panel.append(h('h4', {}, text));
}

/** A line of plain text, e.g. what a parameter does according to the docs. */
export function note(panel: HTMLElement, text: string): HTMLElement {
  const p = h('p', { class: 'tt-note' }, text);
  panel.append(p);
  return p;
}

export interface Row<T> {
  /** Shows `v` without firing the change callback. */
  set(v: T): void;
}

/**
 * Puts a core control into the 3-column grid (name, input, output): the name first, and an
 * empty <output> filler after every control that has none of its own.
 */
function row(wrap: HTMLLabelElement, label: string): void {
  wrap.classList.add('tt-row');
  const name = wrap.querySelector('.ctl-name');
  if (name instanceof HTMLElement) {
    name.title = label;
    wrap.prepend(name);
  }
  if (!wrap.querySelector('output')) wrap.append(h('output'));
}

export function slider(
  panel: HTMLElement,
  label: string,
  range: { min: number; max: number; step: number; value: number },
  onInput: (v: number) => void,
): Row<number> {
  const c = core.slider(panel, { ...range, label, format: (v) => fmt(v, range.step), onInput });
  row(c.wrap, label);
  return { set: c.set };
}

/** A colour picker; values are 0xRRGGBB numbers, as the docs write colours. */
export function colour(panel: HTMLElement, label: string, hex: number, onInput: (hex: number) => void): Row<number> {
  const css = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
  const c = core.color(panel, { label, value: css(hex), onInput: (v) => onInput(parseInt(v.slice(1), 16)) });
  row(c.wrap, label);
  return { set: (v) => c.set(css(v)) };
}

export function toggle(panel: HTMLElement, label: string, checked: boolean, onChange: (on: boolean) => void): Row<boolean> {
  const c = core.toggle(panel, { label, checked, onChange });
  row(c.wrap, label);
  return { set: c.set };
}

export function select<T extends string>(
  panel: HTMLElement,
  label: string,
  options: readonly (T | { value: T; label: string })[],
  value: T,
  onChange: (v: T) => void,
): Row<T> {
  const c = core.select<T>(panel, {
    label,
    options: options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
    value,
    onChange,
  });
  row(c.wrap, label);
  return { set: c.set };
}

/** A row of buttons; returns them in order. */
export function buttons(panel: HTMLElement, items: readonly [label: string, onClick: () => void][]): HTMLButtonElement[] {
  const row = h('div', { class: 'tt-buttons' });
  const made = items.map(([label, onClick]) => {
    return core.button(row, { label, onClick });
  });
  panel.append(row);
  return made;
}
