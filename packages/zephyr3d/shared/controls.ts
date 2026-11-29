// Full-view inputs for Zephyr3D examples: selects, sliders, toggles, buttons
import * as ui from '@/ui/controls.ts';

/**
 * Examples run inside their iframe but their controls sit in the gallery page, so every
 * element is made with the bar's own document (bar.ownerDocument), never the iframe's.
 */

/** The row above the view that holds an example's controls. Never built in a card. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = el.ownerDocument.createElement('div');
  bar.className = 'z3s-bar';
  el.append(bar);
  return bar;
}

export function select<T extends string>(
  bar: HTMLElement,
  label: string,
  values: readonly T[],
  value: T,
  onChange: (v: T) => void,
): HTMLSelectElement {
  return ui.select<T>(bar, { label, options: values.map((v) => ({ value: v, label: v })), value, onChange }).input;
}

export function slider(
  bar: HTMLElement,
  label: string,
  [min, max, step]: readonly [number, number, number],
  value: number,
  onInput: (v: number) => void,
): HTMLInputElement {
  return ui.slider(bar, { label, min, max, step, value, onInput }).input;
}

export function toggle(bar: HTMLElement, label: string, value: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return ui.toggle(bar, { label, checked: value, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(bar, { label, onClick });
}

/** A colour input; onInput gets r, g, b in 0..1. */
export function color(bar: HTMLElement, label: string, hex: string, onInput: (r: number, g: number, b: number) => void): HTMLInputElement {
  return ui.color(bar, {
    label,
    value: hex,
    onInput: (h) => {
      const n = parseInt(h.slice(1), 16);
      onInput(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    },
  }).input;
}
