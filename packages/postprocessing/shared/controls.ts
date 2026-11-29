// Control-bar inputs for the full view: sliders, selects, buttons, readouts
import { button as ctlButton, select as ctlSelect, slider as ctlSlider, toggle } from '@/ui/controls.ts';

/** A wrapping row of controls under the canvas. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;width:100%;padding:8px 4px 0';
  el.append(bar);
  return bar;
}

export function slider(
  bar: HTMLElement,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
): HTMLInputElement {
  return ctlSlider(bar, { label, min, max, step, value, onInput }).input;
}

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

/** A line of monospace status text; set `.textContent` to update it. */
export function readout(parent: HTMLElement, text = ''): HTMLDivElement {
  const div = document.createElement('div');
  div.style.cssText = 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);white-space:pre-wrap';
  div.textContent = text;
  parent.append(div);
  return div;
}

/** A label pinned over the top-left of a stage, for cards and status lines. */
export function overlay(el: HTMLElement, text = ''): HTMLDivElement {
  el.style.position = 'relative';
  const div = document.createElement('div');
  div.style.cssText =
    'position:absolute;left:8px;top:6px;font:12px/1.3 ui-monospace,monospace;color:#e8ecf2;text-shadow:0 1px 2px #000;pointer-events:none;white-space:pre';
  div.textContent = text;
  el.append(div);
  return div;
}
