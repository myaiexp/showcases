// Full-view inputs for the Plotly examples: selects, sliders, toggles, readout
import * as ui from '@/ui/controls.ts';

/** The row above the graph that holds an example's controls. Never built in a card. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = document.createElement('div');
  bar.className = 'pl-bar';
  el.append(bar);
  return bar;
}

export function select<T extends string>(
  bar: HTMLElement,
  label: string,
  values: readonly T[],
  value: T,
  onChange: (v: T) => void,
): HTMLSelectElement {
  const options = values.map((v) => ({ value: v, label: v }));
  return ui.select(bar, { label, options, value, onChange }).input;
}

export function slider(
  bar: HTMLElement,
  label: string,
  [min, max, step]: readonly [number, number, number],
  value: number,
  onInput: (v: number) => void,
): HTMLInputElement {
  return ui.slider(bar, { label, min, max, step, value, onInput }).input;
}

export function toggle(bar: HTMLElement, label: string, value: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return ui.toggle(bar, { label, checked: value, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(bar, { label, onClick });
}

/** A small text line under the graph, for event payloads and other read-outs. */
export function readout(el: HTMLElement): HTMLPreElement {
  const pre = document.createElement('pre');
  pre.className = 'pl-readout';
  el.append(pre);
  return pre;
}
