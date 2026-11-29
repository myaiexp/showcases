// Shared full-view controls: button, slider, toggle, select, color and text inputs
//
// Every gallery's control bar renders through these, so controls look and behave the same
// across packages. Package shared/controls.ts files are thin adapters over this that keep
// their own argument orders for the examples that call them.
import './controls.css';

/** A labelled input: `set()` changes its value (and readout) without calling the handler. */
export interface Control<V, E extends HTMLElement> {
  wrap: HTMLLabelElement;
  input: E;
  set(value: V): void;
}

interface Base {
  label: string;
  /** Removes the listener when aborted; pass the stage's signal when there is one. */
  signal?: AbortSignal;
}

export interface ButtonOptions extends Base {
  onClick: () => void;
  title?: string;
}
export interface SliderOptions extends Base {
  min: number;
  max: number;
  step: number;
  value: number;
  /** Readout text; default: the value with as many decimals as `step` has, at most 4. */
  format?: (value: number) => string;
  onInput: (value: number) => void;
}
export interface ToggleOptions extends Base {
  checked: boolean;
  onChange: (checked: boolean) => void;
}
export interface SelectOption<T> {
  value: T;
  label: string;
}
export interface SelectOptions<T> extends Base {
  options: readonly SelectOption<T>[];
  /** Matched by identity; the first option when absent or unmatched. */
  value?: T;
  onChange: (value: T) => void;
}
export interface ColorOptions extends Base {
  /** `#rrggbb`. */
  value: string;
  onInput: (hex: string) => void;
}
export interface TextOptions extends Base {
  value: string;
  onChange: (value: string) => void;
  /** When to call onChange: every keystroke (default), on commit, or on Enter. */
  on?: 'input' | 'change' | 'enter';
  size?: number;
}

/** Decimals in `step` (0.25 → 2, 1 → 0), at most 4. */
export function stepDecimals(step: number): number {
  for (let d = 0; d < 4; d++) {
    const scaled = step * 10 ** d;
    if (Math.abs(scaled - Math.round(scaled)) < 1e-9) return d;
  }
  return 4;
}

// Built with the bar's own document, so bars inside an iframe (aframe, zephyr3d) work.
function make<K extends keyof HTMLElementTagNameMap>(bar: HTMLElement, tag: K): HTMLElementTagNameMap[K] {
  return bar.ownerDocument.createElement(tag);
}

function labelled(bar: HTMLElement, label: string, input: HTMLElement, inputFirst = false): HTMLLabelElement {
  const wrap = make(bar, 'label');
  wrap.className = 'ctl';
  const name = make(bar, 'span');
  name.className = 'ctl-name';
  name.textContent = label;
  if (inputFirst) wrap.append(input, name);
  else wrap.append(name, input);
  bar.append(wrap);
  return wrap;
}

export function button(bar: HTMLElement, o: ButtonOptions): HTMLButtonElement {
  const b = make(bar, 'button');
  b.type = 'button';
  b.className = 'btn';
  b.textContent = o.label;
  if (o.title) b.title = o.title;
  b.addEventListener('click', () => o.onClick(), { signal: o.signal });
  bar.append(b);
  return b;
}

export function slider(bar: HTMLElement, o: SliderOptions): Control<number, HTMLInputElement> {
  const input = make(bar, 'input');
  input.type = 'range';
  input.min = String(o.min);
  input.max = String(o.max);
  input.step = String(o.step);
  input.value = String(o.value);
  const decimals = stepDecimals(o.step);
  const format = o.format ?? ((v: number) => v.toFixed(decimals));
  const out = make(bar, 'output');
  const wrap = labelled(bar, o.label, input);
  wrap.append(out);
  const show = (): number => {
    const v = Number(input.value);
    out.textContent = format(v);
    return v;
  };
  show();
  input.addEventListener('input', () => o.onInput(show()), { signal: o.signal });
  return {
    wrap,
    input,
    set(v) {
      input.value = String(v);
      show();
    },
  };
}

export function toggle(bar: HTMLElement, o: ToggleOptions): Control<boolean, HTMLInputElement> {
  const input = make(bar, 'input');
  input.type = 'checkbox';
  input.checked = o.checked;
  input.addEventListener('change', () => o.onChange(input.checked), { signal: o.signal });
  return {
    wrap: labelled(bar, o.label, input, true),
    input,
    set(v) {
      input.checked = v;
    },
  };
}

export function select<T>(bar: HTMLElement, o: SelectOptions<T>): Control<T, HTMLSelectElement> {
  const input = make(bar, 'select');
  // The option index is the <option> value, so T can be any type and keeps its identity.
  o.options.forEach((opt, i) => {
    const el = make(bar, 'option');
    el.value = String(i);
    el.textContent = opt.label;
    input.append(el);
  });
  const set = (v: T | undefined): void => {
    input.selectedIndex = Math.max(0, o.options.findIndex((opt) => opt.value === v));
  };
  set(o.value);
  input.addEventListener(
    'change',
    () => {
      const picked = o.options[input.selectedIndex];
      if (picked) o.onChange(picked.value);
    },
    { signal: o.signal },
  );
  return { wrap: labelled(bar, o.label, input), input, set };
}

export function color(bar: HTMLElement, o: ColorOptions): Control<string, HTMLInputElement> {
  const input = make(bar, 'input');
  input.type = 'color';
  input.value = o.value;
  input.addEventListener('input', () => o.onInput(input.value), { signal: o.signal });
  return {
    wrap: labelled(bar, o.label, input),
    input,
    set(v) {
      input.value = v;
    },
  };
}

export function text(bar: HTMLElement, o: TextOptions): Control<string, HTMLInputElement> {
  const input = make(bar, 'input');
  input.type = 'text';
  input.value = o.value;
  input.spellcheck = false;
  if (o.size) input.size = o.size;
  const on = o.on ?? 'input';
  if (on === 'enter') {
    input.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Enter') o.onChange(input.value);
      },
      { signal: o.signal },
    );
  } else {
    input.addEventListener(on, () => o.onChange(input.value), { signal: o.signal });
  }
  return {
    wrap: labelled(bar, o.label, input),
    input,
    set(v) {
      input.value = v;
    },
  };
}
