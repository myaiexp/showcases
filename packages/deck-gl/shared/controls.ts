// Control-bar inputs for the full view: buttons, sliders, selects, checks
import * as ui from '@/ui/controls.ts';

/** A centred, wrapping row under the stage. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = document.createElement('div');
  bar.style.display = 'flex';
  bar.style.flexWrap = 'wrap';
  bar.style.gap = '8px 14px';
  bar.style.alignItems = 'center';
  bar.style.justifyContent = 'center';
  bar.style.marginTop = '12px';
  bar.style.width = '100%';
  el.append(bar);
  return bar;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(bar, { label, onClick });
}

/** A range input whose label shows the current value. */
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

export function select<T extends string>(
  bar: HTMLElement,
  label: string,
  options: readonly T[],
  onChange: (v: T) => void,
  initial?: T,
): HTMLSelectElement {
  return ui.select(bar, { label, options: options.map((o) => ({ value: o, label: o })), value: initial, onChange }).input;
}

export function check(bar: HTMLElement, label: string, value: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return ui.toggle(bar, { label, checked: value, onChange }).input;
}

/** A line of monospace text under the stage, for readouts and event logs. */
export function readout(el: HTMLElement, initial = ''): HTMLDivElement {
  const line = document.createElement('div');
  line.style.marginTop = '10px';
  line.style.fontFamily = 'var(--font-mono, monospace)';
  line.style.fontSize = '13px';
  line.style.color = 'var(--fg-2)';
  line.style.textAlign = 'center';
  line.style.minHeight = '1.4em';
  line.style.width = '100%';
  line.style.whiteSpace = 'pre-wrap';
  line.textContent = initial;
  el.append(line);
  return line;
}
