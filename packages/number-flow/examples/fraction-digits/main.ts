// Fraction digits: minimumFractionDigits and maximumFractionDigits decide how many decimals roll
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const SETUPS = [
  { label: 'max 0', format: { maximumFractionDigits: 0 } },
  { label: 'min 2 / max 2', format: { minimumFractionDigits: 2, maximumFractionDigits: 2 } },
  { label: 'min 0 / max 4', format: { minimumFractionDigits: 0, maximumFractionDigits: 4 } },
];
const VALUES = [3.14159, 2.5, 10, 0.075, 1234.5678, 99.9];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Same value, three fraction-digit settings.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '19px' : '40px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '16em';

  const flows = SETUPS.map(({ label, format }) => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.format = format;
    line.append(tag, flow);
    col.append(line);
    return flow;
  });
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    for (const flow of flows) flow.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(VALUES[++n % VALUES.length]!));
    stage.say('minimum / maximumFractionDigits');
  } else {
    stage.say('Fraction digits are padded to the minimum and rounded to the maximum.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
    stage.button('Random', { onClick: () => show(Math.round(Math.random() * 1e6) / 1000) });
  }

  return stage.dispose;
};

export default mount;
