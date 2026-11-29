// Full-view inputs for TanStack Charts examples: toggles, selects, sliders, text
import { button as coreButton, select as coreSelect, slider as coreSlider, text, toggle } from '@/ui/controls.ts';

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
  return coreSelect(bar, { label, options: options.map(([v, text]) => ({ value: v, label: text })), value, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return coreButton(bar, { label, onClick });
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
  return coreSlider(bar, { label, min, max, step, value, onInput, format }).input;
}

export function textInput(bar: HTMLElement, label: string, value: string, onInput: (v: string) => void, size = 6): HTMLInputElement {
  return text(bar, { label, value, onChange: onInput, size }).input;
}
