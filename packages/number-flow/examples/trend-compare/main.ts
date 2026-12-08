// Trend compare: the same values with trend 1, 0 and -1 on three flows
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const TRENDS = [1, 0, -1];
const VALUES = [1000, 450, 2800, 960, 1730, 90, 2450];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One value stream, three trends.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '18px' : '52px';

  const flows = TRENDS.map((trend) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = `trend ${trend > 0 ? '+1' : trend}`;
    const flow = document.createElement('number-flow');
    flow.trend = trend;
    cell.append(tag, flow);
    row.append(cell);
    return flow;
  });
  stage.root.append(row);

  let n = 0;
  const show = (value: number): void => {
    for (const flow of flows) flow.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1600, () => show(VALUES[++n % VALUES.length]!));
    stage.say('trend 1 / 0 / -1');
  } else {
    stage.say('+1 always rolls up, -1 always rolls down, 0 follows each digit.');
    stage.button('+400', { onClick: () => show(Number(flows[0]!.value) + 400) });
    stage.button('-400', { onClick: () => show(Math.max(0, Number(flows[0]!.value) - 400)) });
    stage.button('Random', { onClick: () => show(Math.floor(Math.random() * 3000)) });
  }

  return stage.dispose;
};

export default mount;
