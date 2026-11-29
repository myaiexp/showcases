// Full-view inputs for HyperFrames examples: buttons, sliders, selects, checkboxes, a log
import * as ui from '@/ui/controls.ts';
import type { Stage } from './stage.ts';

/** A button in the control bar; null in cards. */
export function button(stage: Stage, label: string, onClick: () => void): HTMLButtonElement | null {
  return stage.bar ? ui.button(stage.bar, { label, onClick, signal: stage.signal }) : null;
}

/** A range input in the control bar; null in cards. */
export function slider(
  stage: Stage,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
  format?: (v: number) => string,
): HTMLInputElement | null {
  if (!stage.bar) return null;
  return ui.slider(stage.bar, { label, min, max, step, value, onInput, format, signal: stage.signal }).input;
}

/** A select in the control bar; null in cards. */
export function select<T extends string>(
  stage: Stage,
  label: string,
  options: readonly T[],
  onChange: (v: T) => void,
  value: T = options[0]!,
): HTMLSelectElement | null {
  if (!stage.bar) return null;
  const opts = options.map((o) => ({ value: o, label: o }));
  return ui.select(stage.bar, { label, options: opts, value, onChange, signal: stage.signal }).input;
}

/** A checkbox in the control bar; null in cards. */
export function checkbox(stage: Stage, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement | null {
  return stage.bar ? ui.toggle(stage.bar, { label, checked, onChange, signal: stage.signal }).input : null;
}

/** A scrolling monospace log under the player in the full view; `write` is a no-op in cards. */
export function log(stage: Stage, lines = 8): (text: string) => void {
  const pre = stage.panel();
  if (!pre) return () => {};
  pre.style.height = `${lines * 1.45}em`;
  const kept: string[] = [];
  return (text) => {
    kept.push(text);
    if (kept.length > lines) kept.shift();
    pre.textContent = kept.join('\n');
  };
}
