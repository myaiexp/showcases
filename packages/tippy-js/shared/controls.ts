// Full-view inputs for Tippy.js examples: sliders, selects, toggles, buttons, logs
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
  div.style.cssText = 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);white-space:pre-wrap';
  div.textContent = text;
  parent.append(div);
  return div;
}

/** A scrolling list of timestamped lines, newest at the bottom, keeping the last `max`. */
export function log(parent: HTMLElement, max = 8): { add(line: string): void; clear(): void; el: HTMLElement } {
  const el = document.createElement('div');
  el.style.cssText =
    'font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);white-space:pre;overflow:hidden;min-height:1.5em';
  parent.append(el);
  const t0 = performance.now();
  return {
    el,
    add(line) {
      const row = document.createElement('div');
      row.textContent = `${((performance.now() - t0) / 1000).toFixed(2).padStart(6)}s  ${line}`;
      el.append(row);
      while (el.childElementCount > max) el.firstElementChild?.remove();
    },
    clear() {
      el.replaceChildren();
    },
  };
}
