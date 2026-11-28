// Full-view inputs for Paper.js examples: sliders, selects, toggles, buttons, readouts
import type { Stage } from './stage.ts';

const ROW = 'display:flex;gap:6px;align-items:center;font-size:13px';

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
    stage.run(() => onInput(Number(input.value)));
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
  sel.addEventListener('change', () => stage.run(() => onChange(sel.value as T)));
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
  input.addEventListener('change', () => stage.run(() => onChange(input.checked)));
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
  b.addEventListener('click', () => stage.run(onClick));
  stage.bar.append(b);
  return b;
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
