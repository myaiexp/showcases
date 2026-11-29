// Full-view inputs for Chart.js examples: buttons, selects, sliders, log
import * as ui from '@/ui/controls.ts';

/** The row above the chart that holds an example's controls. Never built in a card. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px 14px',
    alignItems: 'center',
    width: '100%',
    padding: '0 0 10px',
    fontSize: '13px',
  });
  el.append(bar);
  return bar;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(bar, { label, onClick });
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

/** A small scrolling text log under the chart, newest line first. */
export function log(el: HTMLElement, lines = 6): (text: string) => void {
  const pre = document.createElement('pre');
  Object.assign(pre.style, {
    width: '100%',
    margin: '8px 0 0',
    font: '12px ui-monospace, monospace',
    color: 'var(--fg-2)',
    minHeight: `${lines * 1.4}em`,
    whiteSpace: 'pre-wrap',
  });
  el.append(pre);
  const kept: string[] = [];
  return (text) => {
    kept.unshift(text);
    kept.length = Math.min(kept.length, lines);
    pre.textContent = kept.join('\n');
  };
}
