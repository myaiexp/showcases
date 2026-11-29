// Full-view inputs for Marked examples: selects, toggles, buttons, sliders
import { button as ctlButton, select as ctlSelect, slider as ctlSlider, toggle } from '@/ui/controls.ts';

export function select<T extends string>(
  bar: HTMLElement,
  label: string,
  options: readonly T[],
  onChange: (v: T) => void,
  value: T = options[0]!,
): HTMLSelectElement {
  return ctlSelect(bar, { label, options: options.map((o) => ({ value: o, label: o })), value, onChange }).input;
}

export function checkbox(bar: HTMLElement, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return toggle(bar, { label, checked, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ctlButton(bar, { label, onClick });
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
  return ctlSlider(bar, { label, min, max, step, value, format, onInput }).input;
}

/** A line of monospace status text; set `.textContent` to update it. */
export function readout(parent: HTMLElement, text = ''): HTMLDivElement {
  const div = document.createElement('div');
  div.className = 'mk-readout';
  div.textContent = text;
  parent.append(div);
  return div;
}
