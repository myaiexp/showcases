// DOM helpers for the loop example: a lane with a circle, and the settings controls
import { controlRow, select, slider, toggle } from '../../shared/controls.ts';

export interface Settings {
  loop: number | boolean;
  alternate: boolean;
  reversed: boolean;
  loopDelay: number;
}

export const buildLane = (text: string) => {
  const root = document.createElement('div');
  root.className = 'lane';
  const label = document.createElement('span');
  label.className = 'label';
  label.textContent = text;
  const track = document.createElement('div');
  track.className = 'track';
  const circle = document.createElement('div');
  circle.className = 'circle';
  track.append(circle);
  root.append(label, track);
  return { root, label, circle };
};

const loopChoices: { label: string; value: number | boolean }[] = [
  { label: '0', value: 0 },
  { label: '1', value: 1 },
  { label: '3', value: 3 },
  { label: 'true', value: true },
];

/** Builds the settings row; returns the starting settings, and each change reports all four. */
export const buildControls = (parent: HTMLElement, onChange: (s: Settings) => void): Settings => {
  let settings: Settings = { loop: 3, alternate: false, reversed: false, loopDelay: 400 };
  const set = (change: Partial<Settings>): void => {
    settings = { ...settings, ...change };
    onChange(settings);
  };
  const row = controlRow(parent);
  select(row, 'loop', loopChoices, settings.loop, (loop) => set({ loop }));
  toggle(row, 'alternate', settings.alternate, (alternate) => set({ alternate }));
  toggle(row, 'reversed', settings.reversed, (reversed) => set({ reversed }));
  const delay = { min: 0, max: 1500, step: 100, value: settings.loopDelay, format: (v: number) => `${v} ms` };
  slider(row, 'loopDelay', delay, (loopDelay) => set({ loopDelay }));
  return settings;
};
