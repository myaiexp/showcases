// Full-view inputs for melonJS examples: selects, sliders, toggles, buttons
import * as ui from '@/ui/controls.ts';

/**
 * Examples run inside their iframe but their controls sit in the gallery page, so every
 * element is made with the bar's own document (bar.ownerDocument), never the iframe's.
 * Each helper takes `stage.bar` and does nothing when it is null (a card), so an example
 * can call it unconditionally.
 */

/** The row above the view that holds an example's controls. Never built in a card. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = el.ownerDocument.createElement('div');
  bar.className = 'mjs-bar';
  el.append(bar);
  return bar;
}

export function select<T extends string>(
  bar: HTMLElement | null,
  label: string,
  values: readonly T[],
  value: T,
  onChange: (v: T) => void,
): HTMLSelectElement | null {
  if (!bar) return null;
  return ui.select<T>(bar, { label, options: values.map((v) => ({ value: v, label: v })), value, onChange }).input;
}

export function slider(
  bar: HTMLElement | null,
  label: string,
  [min, max, step]: readonly [number, number, number],
  value: number,
  onInput: (v: number) => void,
): HTMLInputElement | null {
  if (!bar) return null;
  return ui.slider(bar, { label, min, max, step, value, onInput }).input;
}

export function toggle(bar: HTMLElement | null, label: string, value: boolean, onChange: (v: boolean) => void): HTMLInputElement | null {
  if (!bar) return null;
  return ui.toggle(bar, { label, checked: value, onChange }).input;
}

export function button(bar: HTMLElement | null, label: string, onClick: () => void): HTMLButtonElement | null {
  if (!bar) return null;
  return ui.button(bar, { label, onClick });
}

/** A colour input; onInput gets the '#rrggbb' string melonJS colours accept. */
export function color(bar: HTMLElement | null, label: string, hex: string, onInput: (hex: string) => void): HTMLInputElement | null {
  if (!bar) return null;
  return ui.color(bar, { label, value: hex, onInput }).input;
}
