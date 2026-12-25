// engine.timeUnit switches two timers (duration 1 and duration 1000) between seconds and milliseconds
import { engine, createTimer, utils, type Timer } from 'animejs';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const card = (label: string): { root: HTMLElement; value: HTMLElement } => {
    const root = document.createElement('div');
    root.className = 'card';
    const l = document.createElement('span');
    l.className = 'label';
    l.textContent = label;
    const value = document.createElement('span');
    value.className = 'value';
    value.textContent = '0';
    root.append(l, value);
    return { root, value };
  };
  const row = document.createElement('div');
  row.className = 'cards';

  if (preview) {
    // Changing engine.timeUnit would re-time every other card, so the preview shows one
    // 1000 ms timer read in both units.
    const ms = card('1000 ms');
    const s = card('same timer, in seconds');
    row.append(ms.root, s.root);
    el.append(row);
    const timer = createTimer({
      duration: 1000,
      loop: true,
      onUpdate: (self) => {
        ms.value.textContent = utils.roundPad(self.iterationCurrentTime, 2);
        s.value.textContent = utils.roundPad(self.iterationCurrentTime / 1000, 2);
      },
    });
    return () => void timer.revert();
  }

  const saved = engine.timeUnit;
  const secs = card('duration: 1');
  const millis = card('duration: 1000');
  row.append(secs.root, millis.root);
  const status = document.createElement('pre');
  status.className = 'status';
  const timers: Timer[] = [
    createTimer({
      duration: 1,
      loop: true,
      onUpdate: (self) => (secs.value.textContent = utils.roundPad(self.iterationCurrentTime, 2)),
    }),
    createTimer({
      duration: 1000,
      loop: true,
      onUpdate: (self) => (millis.value.textContent = utils.roundPad(self.iterationCurrentTime, 2)),
    }),
  ];

  const buttons = document.createElement('div');
  buttons.className = 'buttons';
  const setUnit = (unit: 'ms' | 's'): void => {
    engine.timeUnit = unit;
    show();
  };
  const msBtn = button(buttons, "engine.timeUnit = 'ms'", () => setUnit('ms'));
  const sBtn = button(buttons, "engine.timeUnit = 's'", () => setUnit('s'));
  const show = (): void => {
    const inSeconds = engine.timeUnit === 's';
    msBtn.disabled = !inSeconds;
    sBtn.disabled = inSeconds;
    status.textContent = `timeUnit: '${engine.timeUnit}'   defaults.duration: ${engine.defaults.duration}`;
  };
  show();
  el.append(row, buttons, status);

  return () => {
    timers.forEach((t) => t.revert());
    engine.timeUnit = saved;
  };
};

export default mount;
