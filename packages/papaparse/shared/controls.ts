// Full-view inputs for Papa Parse examples: toggles, selects, sliders, files
import { button as coreButton, select as coreSelect, slider as coreSlider, text, toggle } from '@/ui/controls.ts';

export function checkbox(bar: HTMLElement, label: string, checked: boolean, onChange: (v: boolean) => void): HTMLInputElement {
  return toggle(bar, { label, checked, onChange }).input;
}

/** A select over `options`, shown by their labels. */
export function select<T>(
  bar: HTMLElement,
  label: string,
  options: readonly (readonly [T, string])[],
  onChange: (v: T) => void,
  value: T = options[0]![0],
): HTMLSelectElement {
  return coreSelect(bar, { label, options: options.map(([v, text]) => ({ value: v, label: text })), value, onChange }).input;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return coreButton(bar, { label, onClick });
}

export function slider(
  bar: HTMLElement,
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  onInput: (v: number) => void,
  format: (v: number) => string = String,
): HTMLInputElement {
  return coreSlider(bar, { label, min, max, step, value, onInput, format }).input;
}

export function textInput(bar: HTMLElement, label: string, value: string, onInput: (v: string) => void, size = 6): HTMLInputElement {
  return text(bar, { label, value, onChange: onInput, size }).input;
}

/**
 * "Open a file…" button plus dropping a file anywhere on `dropZone`. The file never
 * leaves the browser: it goes straight to `onFile`.
 */
export function filePicker(bar: HTMLElement, dropZone: HTMLElement, onFile: (file: File) => void, accept = '.csv,.tsv,.txt,text/*'): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.className = 'pp-file-input';
  input.addEventListener('change', () => {
    const f = input.files?.[0];
    if (f) onFile(f);
  });
  button(bar, 'Open a file…', () => input.click());
  bar.append(input);
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('pp-drop');
  });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('pp-drop'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('pp-drop');
    const f = e.dataTransfer?.files[0];
    if (f) onFile(f);
  });
  return input;
}
