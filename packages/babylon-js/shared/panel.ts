// Control panel under the canvas: sliders, selects, buttons, checks, colour pickers, readouts
//
// Styled inline with base.css tokens, so an example needs no style.css just for its
// controls. Previews skip panels (cards take no pointer input), so call this only when
// !ctx.preview. Everything is removed with the panel element.

import * as core from '@/ui/controls.ts';

export interface Panel {
  /** The panel element, already appended to the mount element. */
  el: HTMLElement;
  slider(label: string, min: number, max: number, step: number, value: number, onInput: (v: number) => void): HTMLInputElement;
  select<T extends string>(label: string, options: readonly T[], value: T, onChange: (v: T) => void): HTMLSelectElement;
  button(label: string, onClick: () => void): HTMLButtonElement;
  check(label: string, checked: boolean, onChange: (on: boolean) => void): HTMLInputElement;
  /** A colour picker; onInput gets a '#rrggbb' string. */
  color(label: string, value: string, onInput: (hex: string) => void): HTMLInputElement;
  /** A text line for live values; set its textContent. */
  readout(text?: string): HTMLElement;
  /** Starts a new row of controls. */
  row(): void;
}

/** Panel layout over a core control: the label's own inline spacing, and a tabular readout. */
const tidy = (wrap: HTMLLabelElement): void => {
  Object.assign(wrap.style, { display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' });
  const out = wrap.querySelector('output');
  if (out) Object.assign(out.style, { minWidth: '3.5em', fontVariantNumeric: 'tabular-nums' });
};

export function createPanel(el: HTMLElement): Panel {
  const panel = document.createElement('div');
  Object.assign(panel.style, {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
    padding: 'var(--space-2) var(--space-3)',
    background: 'var(--bg-surface)',
    color: 'var(--fg-2)',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
  });
  el.append(panel);

  let current: HTMLElement;
  const row = (): void => {
    current = document.createElement('div');
    Object.assign(current.style, { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-2) var(--space-4)' });
    panel.append(current);
  };
  row();

  return {
    el: panel,
    row,
    slider(label, min, max, step, value, onInput) {
      const c = core.slider(current, { label, min, max, step, value, onInput });
      c.input.style.accentColor = 'var(--accent)';
      return tidy(c.wrap), c.input;
    },
    select(label, options, value, onChange) {
      const c = core.select<(typeof options)[number]>(current, {
        label,
        options: options.map((o) => ({ value: o, label: o })),
        value,
        onChange,
      });
      return tidy(c.wrap), c.input;
    },
    button(label, onClick) {
      return core.button(current, { label, onClick });
    },
    check(label, checked, onChange) {
      const c = core.toggle(current, { label, checked, onChange });
      return tidy(c.wrap), c.input;
    },
    color(label, value, onInput) {
      const c = core.color(current, { label, value, onInput });
      return tidy(c.wrap), c.input;
    },
    readout(text = '') {
      const span = document.createElement('span');
      span.style.fontVariantNumeric = 'tabular-nums';
      span.style.color = 'var(--fg-1)';
      span.textContent = text;
      current.append(span);
      return span;
    },
  };
}
