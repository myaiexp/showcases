// Full-view panel controls: sliders, selects, toggles, colour lists, presets
import { h } from '@/ui/dom.ts';

const fmt = (v: number, step: number): string =>
  step >= 1 ? String(Math.round(v)) : v.toFixed(step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3);

/** Panel helpers write nothing in cards: pass `stage.panel`, which is null there. */
type Panel = HTMLElement | null;

export interface Row<T> {
  /** Shows `v` without firing the change callback. */
  set(v: T): void;
}
const noRow: Row<never> = { set: () => {} };

export function heading(panel: Panel, text: string): void {
  panel?.append(h('h4', {}, text));
}

/** A line of plain text, e.g. what a parameter does according to the docs. */
export function note(panel: Panel, text: string): HTMLElement | null {
  const p = h('p', { class: 'ps-note' }, text);
  panel?.append(p);
  return panel ? p : null;
}

export interface Range {
  min: number;
  max: number;
  /** Default: 0.01, or 1 for spans over 20. */
  step?: number;
  value: number;
}

export function slider(panel: Panel, label: string, range: Range, onInput: (v: number) => void): Row<number> {
  if (!panel) return noRow;
  const step = range.step ?? (range.max - range.min > 20 ? 1 : 0.01);
  const input = h('input', {
    type: 'range',
    min: String(range.min),
    max: String(range.max),
    step: String(step),
    value: String(range.value),
  });
  const out = h('output', {}, fmt(range.value, step));
  input.addEventListener('input', () => {
    out.textContent = fmt(input.valueAsNumber, step);
    onInput(input.valueAsNumber);
  });
  panel.append(h('label', { class: 'ps-row-ctl' }, h('span', { title: label }, label), input, out));
  return {
    set(v) {
      input.value = String(v);
      out.textContent = fmt(v, step);
    },
  };
}

export function select<T extends string>(
  panel: Panel,
  label: string,
  options: readonly T[],
  value: T,
  onChange: (v: T) => void,
): Row<T> {
  if (!panel) return noRow;
  const el = h('select', {}, ...options.map((o) => h('option', { value: o }, o)));
  el.value = value;
  el.addEventListener('change', () => onChange(el.value as T));
  panel.append(h('label', { class: 'ps-row-ctl' }, h('span', { title: label }, label), el, h('output')));
  return { set: (v) => void (el.value = v) };
}

export function toggle(panel: Panel, label: string, checked: boolean, onChange: (on: boolean) => void): Row<boolean> {
  if (!panel) return noRow;
  const input = h('input', { type: 'checkbox' });
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  panel.append(h('label', { class: 'ps-row-ctl' }, h('span', { title: label }, label), input, h('output')));
  return { set: (v) => void (input.checked = v) };
}

/** One colour picker; values are '#rrggbb' strings, as the docs write colours. */
export function colour(panel: Panel, label: string, value: string, onInput: (v: string) => void): Row<string> {
  if (!panel) return noRow;
  const input = h('input', { type: 'color', value: value.slice(0, 7) });
  input.addEventListener('input', () => onInput(input.value));
  panel.append(h('label', { class: 'ps-row-ctl' }, h('span', { title: label }, label), input, h('output')));
  return { set: (v) => void (input.value = v.slice(0, 7)) };
}

/**
 * An editable colour list with + and − buttons, for the `colors` arrays most shaders take
 * (up to the shader's own maximum, its `…Meta.maxColorCount`).
 */
export function colourList(
  panel: Panel,
  label: string,
  colors: readonly string[],
  limits: { min?: number; max: number },
  onChange: (colors: string[]) => void,
): Row<readonly string[]> {
  if (!panel) return noRow;
  let list = colors.map((c) => c.slice(0, 7));
  const swatches = h('div', { class: 'ps-swatches' });
  const render = (): void => {
    swatches.replaceChildren(
      ...list.map((c, i) => {
        const input = h('input', { type: 'color', value: c, title: `colour ${i + 1}` });
        input.addEventListener('input', () => {
          list[i] = input.value;
          onChange([...list]);
        });
        return input;
      }),
    );
    const less = h('button', { class: 'btn', type: 'button', title: 'remove a colour' }, '−');
    const more = h('button', { class: 'btn', type: 'button', title: 'add a colour' }, '+');
    less.disabled = list.length <= (limits.min ?? 1);
    more.disabled = list.length >= limits.max;
    less.addEventListener('click', () => {
      list = list.slice(0, -1);
      render();
      onChange([...list]);
    });
    more.addEventListener('click', () => {
      list = [...list, `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')}`];
      render();
      onChange([...list]);
    });
    swatches.append(less, more);
  };
  render();
  panel.append(h('span', { class: 'ps-note' }, label), swatches);
  return {
    set(v) {
      list = v.map((c) => c.slice(0, 7));
      render();
    },
  };
}

/** A row of buttons; returns them in order. */
export function buttons(panel: Panel, items: readonly [label: string, onClick: () => void][]): HTMLButtonElement[] {
  if (!panel) return [];
  const row = h('div', { class: 'ps-buttons' });
  const made = items.map(([label, onClick]) => {
    const b = h('button', { class: 'btn', type: 'button' }, label);
    b.addEventListener('click', onClick);
    row.append(b);
    return b;
  });
  panel.append(row);
  return made;
}

/**
 * Preset buttons that mark the active one. The first starts marked and is not applied (the
 * shader is built with it). Returns `show(i)`, which applies and marks preset i, so a card,
 * which has no buttons, can cycle with it too.
 */
export function presets<P extends { name: string }>(
  panel: Panel,
  list: readonly P[],
  apply: (preset: P) => void,
): (i: number) => void {
  const made = buttons(
    panel,
    list.map((p, i) => [p.name, () => show(i)] as [string, () => void]),
  );
  const mark = (i: number): void => made.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  function show(i: number): void {
    apply(list[i]!);
    mark(i);
  }
  mark(0);
  return show;
}
