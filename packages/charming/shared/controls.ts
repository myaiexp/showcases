// Full-view inputs for Charming examples: buttons, sliders, selects, checkboxes, a log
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
