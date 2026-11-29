// Full-view inputs for Paper.js examples: sliders, selects, toggles, buttons, readouts
import { button as coreButton, select as coreSelect, slider as coreSlider, toggle } from '@/ui/controls.ts';
import type { Stage } from './stage.ts';

// Every handler runs through stage.run: the scope must be active when an example draws.

/** A range input in the control bar; `onInput` runs with the stage's scope active. Null in cards. */
export function slider(
  stage: Stage,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
  format: (v: number) => string = String,
): HTMLInputElement | null {
  if (!stage.bar) return null;
  return coreSlider(stage.bar, { label, min, max, step, value, format, onInput: (v) => stage.run(() => onInput(v)) }).input;
}

export function select<T extends string>(
  stage: Stage,
  label: string,
  options: readonly T[],
  onChange: (v: T) => void,
  value: T = options[0]!,
): HTMLSelectElement | null {
  if (!stage.bar) return null;
  return coreSelect(stage.bar, {
    label,
    options: options.map((o) => ({ value: o, label: o })),
    value,
    onChange: (v) => stage.run(() => onChange(v)),
  }).input;
}

export function checkbox(stage: Stage, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement | null {
  if (!stage.bar) return null;
  return toggle(stage.bar, { label, checked, onChange: (v) => stage.run(() => onChange(v)) }).input;
}

export function button(stage: Stage, label: string, onClick: () => void): HTMLButtonElement | null {
  if (!stage.bar) return null;
  return coreButton(stage.bar, { label, onClick: () => stage.run(onClick) });
}

/** A line of monospace text under the canvas in the full view; null in cards. */
export function readout(stage: Stage, text = ''): HTMLDivElement | null {
  if (stage.preview) return null;
  const div = document.createElement('div');
  div.style.cssText = 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);white-space:pre-wrap;max-width:760px';
  div.textContent = text;
  stage.box.append(div);
  return div;
}
