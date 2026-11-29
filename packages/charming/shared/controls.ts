// Full-view inputs for Charming examples: buttons, sliders, selects, checkboxes, a log
import type { Stage } from './stage.ts';

const ROW = 'display:flex;gap:6px;align-items:center;font-size:13px';

/** A button in the control bar; null in cards. */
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
  const wrap = document.createElement('label');
  wrap.style.cssText = ROW;
  const text = document.createElement('span');
  text.style.cssText = 'font-variant-numeric:tabular-nums;min-width:10ch';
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

/** A select in the control bar; null in cards. */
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

/** A checkbox in the control bar; null in cards. */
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
