// Full-view inputs for Embedding Atlas examples: sliders, selects, toggles
import * as core from '@/ui/controls.ts';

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
  return core.slider(bar, { label, min, max, step, value, onInput, format }).input;
}

export function select<T extends string>(
  bar: HTMLElement,
  label: string,
  options: readonly T[],
  onChange: (v: T) => void,
  value: T = options[0]!,
): HTMLSelectElement {
  return core.select<T>(bar, { label, options: options.map((o) => ({ value: o, label: o })), value, onChange }).input;
}

export function checkbox(bar: HTMLElement, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return core.toggle(bar, { label, checked, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return core.button(bar, { label, onClick });
}

export function textInput(bar: HTMLElement, label: string, value: string, onChange: (v: string) => void): HTMLInputElement {
  const { input } = core.text(bar, { label, value, onChange, on: 'change' });
  input.style.width = '14em';
  return input;
}

/** A line of monospace status text; set `.textContent` to update it. */
export function readout(parent: HTMLElement, text = ''): HTMLDivElement {
  const div = document.createElement('div');
  div.style.cssText =
    'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);white-space:pre-wrap;max-width:100%;overflow-wrap:anywhere';
  div.textContent = text;
  parent.append(div);
  return div;
}

/** A scrolling list of the latest events, newest first, capped at `max` lines. */
export function eventLog(parent: HTMLElement, max = 8): (line: string) => void {
  const box = document.createElement('div');
  box.style.cssText = `font:12px/1.45 ui-monospace,monospace;color:var(--fg-2);width:100%;max-width:680px;
    min-height:${max * 1.45}em;white-space:pre;overflow:hidden`;
  parent.append(box);
  const lines: string[] = [];
  return (line) => {
    lines.unshift(line);
    lines.length = Math.min(lines.length, max);
    box.textContent = lines.join('\n');
  };
}
