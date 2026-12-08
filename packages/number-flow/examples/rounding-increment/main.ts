// Rounding increment: roundingIncrement 5 rounds cents to nickels, roundingMode picks the direction
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const MODES = ['halfExpand', 'ceil', 'floor', 'trunc'] as const;
const VALUES = [1.23, 4.78, 9.02, 2.5, 7.99, 0.11];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every price is rounded to the nearest 5 cents or forced up or down, by roundingMode.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '17px' : '38px';
  const raw = document.createElement('div');
  raw.className = 'raw';

  const flows = MODES.map((roundingMode) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = roundingMode;
    const flow = document.createElement('number-flow');
    // roundingIncrement needs equal minimum and maximum fraction digits.
    flow.format = {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      roundingIncrement: 5,
      roundingMode,
    };
    cell.append(tag, flow);
    row.append(cell);
    return flow;
  });
  stage.root.append(raw, row);

  let n = 0;
  const show = (value: number): void => {
    raw.textContent = `input ${value.toFixed(3)}`;
    for (const flow of flows) flow.update(value);
    stage.info(`flow.update(${value})  // roundingIncrement: 5`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(VALUES[++n % VALUES.length]!));
    stage.say('roundingIncrement + roundingMode');
  } else {
    stage.say('Nickel rounding: 1.23 becomes 1.25 (halfExpand, ceil) or 1.20 (floor, trunc).');
    stage.button('Next price', { onClick: () => show(VALUES[++n % VALUES.length]!) });
    stage.button('Random', { onClick: () => show(Math.round(Math.random() * 10_000) / 1000) });
  }

  return stage.dispose;
};

export default mount;
