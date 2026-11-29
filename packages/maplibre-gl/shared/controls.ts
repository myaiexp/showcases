// Control-bar inputs shared by the examples: a labelled slider and a select
import * as ui from '@/ui/controls.ts';

export function slider(
  bar: HTMLElement,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
): HTMLInputElement {
  return ui.slider(bar, { label, min, max, step, value, onInput }).input;
}

export function select(
  bar: HTMLElement,
  label: string,
  options: string[],
  onChange: (v: string) => void,
): HTMLSelectElement {
  return ui.select(bar, { label, options: options.map((o) => ({ value: o, label: o })), onChange }).input;
}
