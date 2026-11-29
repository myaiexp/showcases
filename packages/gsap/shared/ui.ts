// DOM helpers for example controls: elements, buttons, checkboxes, sliders
import * as core from '@/ui/controls.ts';

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = '',
  text = '',
  parent?: HTMLElement,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent?.append(e);
  return e;
}

export function btn(text: string, fn: () => void, parent: HTMLElement): HTMLButtonElement {
  return core.button(parent, { label: text, onClick: fn });
}

// The examples' CSS styles label.chk, so the core's label keeps that class beside .ctl.
export function check(text: string, fn: (on: boolean) => void, parent: HTMLElement): HTMLInputElement {
  const c = core.toggle(parent, { label: text, checked: false, onChange: fn });
  c.wrap.classList.add('chk');
  return c.input;
}

export function slider(
  text: string,
  min: number,
  max: number,
  step: number,
  value: number,
  fn: (v: number) => void,
  parent: HTMLElement,
): HTMLInputElement {
  const c = core.slider(parent, { label: text, min, max, step, value, onInput: fn });
  c.wrap.classList.add('chk');
  return c.input;
}
