// Full-view inputs for dotLottie examples: sliders, selects, buttons, logs
import type { Stage } from './stage.ts';

const ROW = 'display:flex;gap:6px;align-items:center;font-size:13px';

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
  const wrap = document.createElement('label');
  wrap.style.cssText = ROW;
  const text = document.createElement('span');
  text.style.cssText = 'font-variant-numeric:tabular-nums;min-width:9ch';
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', min: String(min), max: String(max), step: String(step) });
  input.value = String(value);
  const show = (): void => {
    text.textContent = `${label} ${format(Number(input.value))}`;
  };
  input.addEventListener('input', () => {
    show();
    onInput(Number(input.value));
  });
  show();
  wrap.append(text, input);
  stage.bar.append(wrap);
  return input;
}

export function select<T extends string>(
  stage: Stage,
  label: string,
  options: readonly T[],
  onChange: (v: T) => void,
  value: T = options[0]!,
): HTMLSelectElement | null {
  if (!stage.bar) return null;
  const wrap = document.createElement('label');
  wrap.style.cssText = ROW;
  const sel = document.createElement('select');
  for (const o of options) sel.add(new Option(o, o));
  sel.value = value;
  sel.addEventListener('change', () => onChange(sel.value as T));
  wrap.append(label, sel);
  stage.bar.append(wrap);
  return sel;
}

export function checkbox(stage: Stage, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement | null {
  if (!stage.bar) return null;
  const wrap = document.createElement('label');
  wrap.style.cssText = ROW;
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  wrap.append(input, label);
  stage.bar.append(wrap);
  return input;
}

export function button(stage: Stage, label: string, onClick: () => void): HTMLButtonElement | null {
  if (!stage.bar) return null;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn';
  b.textContent = label;
  b.addEventListener('click', onClick);
  stage.bar.append(b);
  return b;
}

/** A colour input in the control bar. Null in cards. */
export function color(stage: Stage, label: string, value: string, onInput: (hex: string) => void): HTMLInputElement | null {
  if (!stage.bar) return null;
  const wrap = document.createElement('label');
  wrap.style.cssText = ROW;
  const input = document.createElement('input');
  input.type = 'color';
  input.value = value;
  input.addEventListener('input', () => onInput(input.value));
  wrap.append(label, input);
  stage.bar.append(wrap);
  return input;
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
