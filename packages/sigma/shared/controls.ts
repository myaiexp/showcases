// Full-view inputs for the Sigma examples: control row, buttons, sliders, selects, readout
import * as ui from '@/ui/controls.ts';
import './controls.css';

function rowElement(): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'sigma-controls';
  return row;
}

/** The row for an example's controls; goes outside the stage, which Sigma empties on kill(). */
export function controlRow(parent: HTMLElement): HTMLDivElement {
  const row = rowElement();
  parent.append(row);
  return row;
}

export function button(row: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(row, { label, onClick });
}

export function checkbox(row: HTMLElement, label: string, checked: boolean, onChange: (on: boolean) => void): HTMLInputElement {
  return ui.toggle(row, { label, checked, onChange }).input;
}

export function slider(
  row: HTMLElement,
  label: string,
  [min, max, step]: readonly [number, number, number],
  value: number,
  onInput: (value: number) => void,
): HTMLInputElement {
  return ui.slider(row, { label, min, max, step, value, onInput }).input;
}

export function select(
  row: HTMLElement,
  label: string,
  options: readonly string[],
  value: string,
  onChange: (value: string) => void,
): HTMLSelectElement {
  return ui.select(row, { label, options: options.map((o) => ({ value: o, label: o })), value, onChange }).input;
}

export function color(row: HTMLElement, label: string, value: string, onInput: (hex: string) => void): HTMLInputElement {
  return ui.color(row, { label, value, onInput }).input;
}

/** A line of text in the row, for hints and live state. */
export function readout(row: HTMLElement, text = ''): HTMLOutputElement {
  const out = document.createElement('output');
  out.textContent = text;
  row.append(out);
  return out;
}

export interface Picker {
  /** Marks the button at `index`; does not call onPick. */
  select(index: number): void;
  readonly root: HTMLElement;
}

/** A row of buttons, one per option. Unattached, so a card can use it without showing it. */
export function makePicker(options: readonly string[], onPick: (index: number) => void): Picker {
  const root = rowElement();
  const buttons = options.map((text, index) => button(root, text, () => onPick(index)));
  return {
    root,
    select(index) {
      buttons.forEach((b, i) => b.classList.toggle('btn-primary', i === index));
    },
  };
}
