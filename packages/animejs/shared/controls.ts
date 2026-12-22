// Full-view inputs for the anime.js examples: control row, buttons, sliders, selects, checkboxes
import * as ui from '@/ui/controls.ts';

export function controlRow(parent: HTMLElement): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'controls';
  parent.append(row);
  return row;
}

export function button(parent: HTMLElement, label: string, onClick: () => void, primary = false): HTMLButtonElement {
  const b = ui.button(parent, { label, onClick });
  b.classList.toggle('btn-primary', primary);
  return b;
}

/** Marks the one active button of a group. */
export function setActive(buttons: readonly HTMLButtonElement[], active: number): void {
  buttons.forEach((b, i) => b.classList.toggle('btn-primary', i === active));
}

export interface SliderOptions {
  min: number;
  max: number;
  step: number;
  value: number;
  /** Readout text; default: the value with as many decimals as `step`. */
  format?: (value: number) => string;
}

export function slider(parent: HTMLElement, label: string, opts: SliderOptions, onInput: (value: number) => void): HTMLInputElement {
  return ui.slider(parent, { label, ...opts, onInput }).input;
}

export function select<T>(
  parent: HTMLElement,
  label: string,
  options: readonly ui.SelectOption<T>[],
  value: T,
  onChange: (value: T) => void,
): HTMLSelectElement {
  return ui.select(parent, { label, options, value, onChange }).input;
}

export function toggle(parent: HTMLElement, label: string, checked: boolean, onChange: (on: boolean) => void): HTMLInputElement {
  return ui.toggle(parent, { label, checked, onChange }).input;
}
