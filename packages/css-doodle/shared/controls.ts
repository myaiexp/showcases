// Full-view inputs for css-doodle examples: positional wrappers over the shared src/ui/controls.ts
import { button as btn, color, select as sel, slider as sld, text, toggle } from '@/ui/controls.ts';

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

/** A colour picker. `onInput` gets the colour as [r, g, b, a] in 0..1, the shape vec4 uniforms take. */
export function colorInput(bar: HTMLElement, label: string, hex: string, onInput: (rgba: [number, number, number, number]) => void): HTMLInputElement {
  return color(bar, { label, value: hex, onInput: (h) => onInput(hexToRgba(h)) }).input;
}

/** '#ff8800' as [1, 0.53, 0, 1]. */
export function hexToRgba(hex: string): [number, number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

/** A plain-text readout in the bar; returns a setter. */
export function readout(bar: HTMLElement, initial = ''): (text: string) => void {
  const span = document.createElement('span');
  span.className = 'cd-readout';
  span.textContent = initial;
  bar.append(span);
  return (text) => {
    span.textContent = text;
  };
}
