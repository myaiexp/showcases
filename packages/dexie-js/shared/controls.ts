// Full-view inputs for Dexie examples: buttons, fields, selects, sliders
import {
  button as ctlButton,
  select as ctlSelect,
  slider as ctlSlider,
  text,
  toggle,
} from '@/ui/controls.ts';
import type { Stage } from './stage.ts';

// Controls render only in the full view: a card's stage has no bar.
const bar = (stage: Stage): HTMLElement => stage.bar ?? document.createElement('div');

/** A button whose async handler reports errors in the scene (see Stage.action). */
export function button(stage: Stage, label: string, onClick: () => unknown, primary = false): HTMLButtonElement {
  const b = ctlButton(bar(stage), { label, onClick: stage.action(onClick), signal: stage.signal });
  if (primary) b.classList.add('btn-primary');
  return b;
}

/** A labelled text field; Enter calls `onEnter` when given. */
export function textField(
  stage: Stage,
  label: string,
  value = '',
  onEnter?: (v: string) => unknown,
  width = 120,
): HTMLInputElement {
  const c = text(bar(stage), {
    label,
    value,
    on: 'enter',
    onChange: (v) => {
      if (onEnter) stage.action(() => onEnter(v))();
    },
    signal: stage.signal,
  });
  c.input.style.width = `${width}px`;
  return c.input;
}

// Library-specific: the core has no number input.
export function numberField(stage: Stage, label: string, value: number, min?: number, max?: number): HTMLInputElement {
  const wrap = document.createElement('label');
  wrap.className = 'ctl';
  const name = document.createElement('span');
  name.className = 'ctl-name';
  name.textContent = label;
  const input = document.createElement('input');
  input.type = 'number';
  input.value = String(value);
  if (min !== undefined) input.min = String(min);
  if (max !== undefined) input.max = String(max);
  input.style.width = '64px';
  wrap.append(name, input);
  stage.bar?.append(wrap);
  return input;
}

export function select<T extends string>(
  stage: Stage,
  label: string,
  options: readonly T[],
  onChange: (v: T) => unknown,
  value: T = options[0]!,
): HTMLSelectElement {
  return ctlSelect(bar(stage), {
    label,
    options: options.map((o) => ({ value: o, label: o })),
    value,
    onChange: (v) => stage.action(() => onChange(v))(),
    signal: stage.signal,
  }).input;
}

export function slider(
  stage: Stage,
  label: string,
  min: number,
  max: number,
  value: number,
  onInput: (v: number) => unknown,
  step = 1,
): HTMLInputElement {
  return ctlSlider(bar(stage), {
    label,
    min,
    max,
    step,
    value,
    onInput: (v) => stage.action(() => onInput(v))(),
    signal: stage.signal,
  }).input;
}

export function checkbox(stage: Stage, label: string, checked: boolean, onChange: (v: boolean) => unknown): HTMLInputElement {
  return toggle(bar(stage), {
    label,
    checked,
    onChange: (v) => stage.action(() => onChange(v))(),
    signal: stage.signal,
  }).input;
}
