// Full-view inputs for dotLottie examples: sliders, selects, buttons, logs
import {
  button as coreButton,
  color as coreColor,
  select as coreSelect,
  slider as coreSlider,
  toggle,
} from '@/ui/controls.ts';
import type { Stage } from './stage.ts';

/** A range input in the control bar. Null in cards. */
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

export function checkbox(stage: Stage, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement | null {
  if (!stage.bar) return null;
  return toggle(stage.bar, { label, checked, onChange }).input;
}

export function button(stage: Stage, label: string, onClick: () => void): HTMLButtonElement | null {
  if (!stage.bar) return null;
  return coreButton(stage.bar, { label, onClick });
}

/** A colour input in the control bar. Null in cards. */
export function color(stage: Stage, label: string, value: string, onInput: (hex: string) => void): HTMLInputElement | null {
  if (!stage.bar) return null;
  return coreColor(stage.bar, { label, value, onInput }).input;
}

/** A line of monospace text under the canvas in the full view; null in cards. */
export function readout(stage: Stage, text = ''): HTMLDivElement | null {
  if (stage.preview) return null;
  const div = document.createElement('div');
  div.style.cssText =
    'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);white-space:pre-wrap;max-width:760px;text-align:center';
  div.textContent = text;
  stage.box.append(div);
  return div;
}

/**
 * A caption laid over the canvas: shown in cards and full views alike, so a card can say
 * what state or frame it is in. Keep it to a few words.
 */
export function caption(stage: Stage, text = ''): HTMLDivElement {
  const div = document.createElement('div');
  div.style.cssText = `position:absolute;left:8px;bottom:6px;z-index:1;pointer-events:none;
    font:${stage.preview ? 11 : 13}px/1.3 ui-monospace,monospace;color:#e8ecf3;
    background:rgba(10,12,16,.6);padding:2px 6px;border-radius:4px;white-space:pre`;
  div.textContent = text;
  stage.frame.append(div);
  return div;
}

/** A scrolling event log under the canvas (newest first, `max` lines). Null in cards. */
export function eventLog(stage: Stage, max = 8): ((line: string) => void) | null {
  if (stage.preview) return null;
  const list = document.createElement('div');
  list.style.cssText = `font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);width:min(560px,100%);
    min-height:${max * 18}px;background:var(--bg-surface);border-radius:6px;padding:6px 10px;box-sizing:border-box`;
  stage.box.append(list);
  return (line) => {
    const row = document.createElement('div');
    row.textContent = line;
    list.prepend(row);
    while (list.childElementCount > max) list.lastElementChild?.remove();
  };
}

/** A block of JSON or code under the canvas (full view only), e.g. the state machine being run. */
export function codeBlock(stage: Stage, text: string): HTMLPreElement | null {
  if (stage.preview) return null;
  const pre = document.createElement('pre');
  pre.style.cssText = `font:11.5px/1.45 ui-monospace,monospace;color:var(--fg-2);width:min(640px,100%);
    max-height:260px;overflow:auto;background:var(--bg-surface);border-radius:6px;padding:8px 12px;margin:0;box-sizing:border-box`;
  pre.textContent = text;
  stage.box.append(pre);
  return pre;
}
