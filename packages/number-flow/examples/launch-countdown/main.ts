// A launch countdown: days, hours, minutes and seconds that roll down and wrap like a clock
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const UNITS = [
  { label: 'days', digits: undefined },
  // Position 1 is the tens digit. Capping it makes 00 → 23 or 00 → 59 one step, like a clock.
  { label: 'hours', digits: { 1: { max: 2 } } },
  { label: 'minutes', digits: { 1: { max: 5 } } },
  { label: 'seconds', digits: { 1: { max: 5 } } },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Ticks once a second. Skip ahead to watch minutes and hours wrap.' });
  const clock = document.createElement('div');
  clock.className = 'clock';
  clock.style.fontSize = stage.preview ? '34px' : '72px';
  stage.root.append(clock);

  const flows = UNITS.map((unit, i) => {
    if (i > 0) {
      const colon = document.createElement('span');
      colon.className = 'colon';
      colon.textContent = ':';
      clock.append(colon);
    }
    const cell = document.createElement('div');
    cell.className = 'cell';
    const flow = document.createElement('number-flow');
    flow.format = { minimumIntegerDigits: 2 };
    flow.trend = -1; // a countdown only ever spins down
    flow.digits = unit.digits; // read when digits are created, so set it before update()
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = unit.label;
    cell.append(flow, label);
    clock.append(cell);
    return flow;
  });

  // Seconds left until launch: 2 days, 0 hours, 1 minute, 5 seconds.
  let left = 2 * 86400 + 65;
  const show = () => {
    const parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
    parts.forEach((n, i) => flows[i]!.update(n));
    stage.say(left > 0 ? `T-minus ${left.toLocaleString('en-US')} s` : 'Liftoff!');
  };
  show();

  stage.every(1000, () => {
    left = left > 0 ? left - 1 : 2 * 86400 + 65;
    show();
  });
  stage.button('Skip 59 s', { onClick: () => ((left = Math.max(0, left - 59)), show()) });
  stage.button('Skip 1 h', { onClick: () => ((left = Math.max(0, left - 3600)), show()) });
  stage.button('Reset', { onClick: () => ((left = 2 * 86400 + 65), show()) });

  return stage.dispose;
};

export default mount;
