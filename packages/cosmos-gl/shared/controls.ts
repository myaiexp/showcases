// Full-view inputs for cosmos.gl examples: positional wrappers over the shared src/ui/controls.ts
import { button, select, slider, toggle, type SelectOption as Option } from '@/ui/controls.ts';

export type SelectOption<T extends string> = Option<T>;

export function addButton(bar: HTMLElement, label: string, onClick: () => void, signal: AbortSignal): HTMLButtonElement {
  return button(bar, { label, onClick, signal });
}

export function addSlider(
  bar: HTMLElement,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
  signal: AbortSignal,
): HTMLInputElement {
  return slider(bar, { label, min, max, step, value, onInput, signal }).input;
}

export function addToggle(
  bar: HTMLElement,
  label: string,
  checked: boolean,
  onChange: (on: boolean) => void,
  signal: AbortSignal,
): HTMLInputElement {
  return toggle(bar, { label, checked, onChange, signal }).input;
}

export function addSelect<T extends string>(
  bar: HTMLElement,
  label: string,
  options: readonly SelectOption<T>[],
  value: T,
  onChange: (v: T) => void,
  signal: AbortSignal,
): HTMLSelectElement {
  return select(bar, { label, options, value, onChange, signal }).input;
}
