// Full-view inputs for VFX-JS examples: toggles, selects, sliders, colours
import { button as ctlButton, color, select as ctlSelect, slider as ctlSlider, text, toggle } from '@/ui/controls.ts';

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
  return ctlSelect(bar, { label, options: options.map(([v, text]) => ({ value: v, label: text })), value, onChange }).input;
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
  return ctlSlider(bar, { label, min, max, step, value, onInput, format }).input;
}

export function textInput(bar: HTMLElement, label: string, value: string, onInput: (v: string) => void, size = 6): HTMLInputElement {
  const c = text(bar, { label, value, onChange: onInput, size });
  c.input.spellcheck = false;
  return c.input;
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
  span.className = 'vx-readout';
  span.textContent = initial;
  bar.append(span);
  return (text) => {
    span.textContent = text;
  };
}
