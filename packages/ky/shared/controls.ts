// Full-view inputs for Ky examples: positional wrappers over the shared src/ui/controls.ts
import { button as btn, select as sel, slider as sld, text, toggle } from '@/ui/controls.ts';

export function checkbox(bar: HTMLElement, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return toggle(bar, { label, checked, onChange }).input;
}

/** A select over `options`, shown by their labels. */
export function select<T>(
  bar: HTMLElement,
  label: string,
  options: readonly (readonly [T, string])[],
  onChange: (v: T) => void,
  value: T = options[0]![0],
): HTMLSelectElement {
  return sel(bar, { label, options: options.map(([v, l]) => ({ value: v, label: l })), value, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return btn(bar, { label, onClick });
}

export function slider(
  bar: HTMLElement,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
  format: (v: number) => string = String,
): HTMLInputElement {
  return sld(bar, { label, min, max, step, value, onInput, format }).input;
}

export function textInput(bar: HTMLElement, label: string, value: string, onInput: (v: string) => void, size = 6): HTMLInputElement {
  return text(bar, { label, value, onChange: onInput, size }).input;
}
