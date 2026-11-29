// Full-view inputs for cobe examples: positional wrappers over the shared src/ui/controls.ts
import * as ui from '@/ui/controls.ts';

export function slider(
  bar: HTMLElement,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
  format?: (v: number) => string,
): HTMLInputElement {
  return ui.slider(bar, { label, min, max, step, value, onInput, format }).input;
}

export function select<T extends string>(
  bar: HTMLElement,
  label: string,
  options: readonly T[],
  onChange: (v: T) => void,
  value: T = options[0]!,
): HTMLSelectElement {
  return ui.select(bar, { label, options: options.map((o) => ({ value: o, label: o })), value, onChange }).input;
}

export function checkbox(bar: HTMLElement, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return ui.toggle(bar, { label, checked, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(bar, { label, onClick });
}

/** A line of monospace status text; set `.textContent` to update it. */
export function readout(parent: HTMLElement, text = ''): HTMLDivElement {
  const div = document.createElement('div');
  div.style.cssText = 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);white-space:pre-wrap';
  div.textContent = text;
  parent.append(div);
  return div;
}

export type Rgb = [number, number, number];

/** A colour input that speaks cobe's colours: [r, g, b] with each channel 0 to 1. */
export function color(bar: HTMLElement, label: string, value: Rgb, onInput: (v: Rgb) => void): HTMLInputElement {
  return ui.color(bar, { label, value: toHex(value), onInput: (hex) => onInput(fromHex(hex)) }).input;
}

export function toHex(c: Rgb): string {
  return `#${c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')}`;
}

export function fromHex(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
