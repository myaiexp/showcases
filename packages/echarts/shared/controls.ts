// Full-view inputs for the ECharts examples: buttons, selects and sliders over the shared core
import * as ui from '@/ui/controls.ts';

/** A row for an example's controls, placed above the chart. Not used in previews. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px 14px',
    alignItems: 'center',
    width: '100%',
    padding: '8px 0',
    fontSize: '13px',
  });
  el.append(bar);
  return bar;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(bar, { label, onClick });
}

/**
 * Starts on the first value; examples pick another by assigning the returned select's
 * `value`. So each option's value is its own text here, where the core uses its index.
 */
export function select(bar: HTMLElement, label: string, values: readonly string[], onChange: (v: string) => void): HTMLSelectElement {
  const options = values.map((v) => ({ value: v, label: v }));
  const { input } = ui.select(bar, { label, options, onChange });
  values.forEach((v, i) => (input.options[i]!.value = v));
  return input;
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
