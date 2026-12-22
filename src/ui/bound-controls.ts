// The control builders bound to one stage: its bar and signal are filled in
import * as controls from './controls.ts';

type Opts<O> = Omit<O, 'label' | 'signal'>;

/** Every builder returns null when the stage has no bar: a gallery card has no controls. */
export interface BoundControls {
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

/** Spread into a stage: `{ ...life, ...boundControls(bar, life.signal), … }`. */
export function boundControls(bar: HTMLElement | null, signal: AbortSignal): BoundControls {
  return {
    button: (label, o) => bar && controls.button(bar, { ...o, label, signal }),
    slider: (label, o) => bar && controls.slider(bar, { ...o, label, signal }),
    toggle: (label, o) => bar && controls.toggle(bar, { ...o, label, signal }),
    select: (label, o) => bar && controls.select(bar, { ...o, label, signal }),
    color: (label, o) => bar && controls.color(bar, { ...o, label, signal }),
    text: (label, o) => bar && controls.text(bar, { ...o, label, signal }),
  };
}
