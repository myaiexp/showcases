// Full-view inputs for Leafer UI examples: sliders, selects, toggles, buttons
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

/** A colour input holding a CSS hex colour, the form the colour props take. */
export function color(bar: HTMLElement, label: string, value: string, onInput: (v: string) => void): HTMLInputElement {
  return ui.color(bar, { label, value, onInput }).input;
}

/** A scrolling event log for the full view (newest line first, capped). */
export function eventLog(parent: HTMLElement, max = 8): (line: string) => void {
  const div = readout(parent);
  div.style.cssText += ';min-height:5.6em;min-width:320px;max-width:720px;text-align:left';
  const lines: string[] = [];
  return (line) => {
    lines.unshift(line);
    lines.length = Math.min(lines.length, max);
    div.textContent = lines.join('\n');
  };
}
