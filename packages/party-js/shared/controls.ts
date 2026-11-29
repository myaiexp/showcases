// Full-view inputs for party.js examples: buttons, sliders, selects, a log
import { button as coreButton, select as coreSelect, slider as coreSlider, toggle } from '@/ui/controls.ts';
import type { Stage } from './stage.ts';

/** A button in the control bar; null in cards. */
export function button(stage: Stage, label: string, onClick: () => void): HTMLButtonElement | null {
  if (!stage.bar) return null;
  return coreButton(stage.bar, { label, onClick });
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
  format: (v: number) => string = String,
): HTMLInputElement | null {
  if (!stage.bar) return null;
  return coreSlider(stage.bar, { label, min, max, step, value, format, onInput }).input;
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
  return coreSelect(stage.bar, { label, options: options.map((o) => ({ value: o, label: o })), value, onChange }).input;
}

/** A checkbox in the control bar; null in cards. */
export function checkbox(stage: Stage, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement | null {
  if (!stage.bar) return null;
  return toggle(stage.bar, { label, checked, onChange }).input;
}

/** A scrolling monospace log under the scene in the full view; `write` is a no-op in cards. */
export function log(stage: Stage, lines = 6): (text: string) => void {
  if (stage.preview) return () => {};
  const div = document.createElement('div');
  div.style.cssText = `font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);white-space:pre;width:min(100%,560px);
    height:${lines * 1.5}em;overflow:hidden;background:var(--bg-surface);border-radius:6px;padding:6px 10px`;
  stage.box.append(div);
  const kept: string[] = [];
  return (text) => {
    kept.push(text);
    if (kept.length > lines) kept.shift();
    div.textContent = kept.join('\n');
  };
}
