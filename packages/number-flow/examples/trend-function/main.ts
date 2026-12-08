// Trend function: trend as (oldValue, value) => number picks a direction for every update
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [120, 135, 400, 380, 40, 60, 330, 310];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Jumps of 100 or more spin up, smaller steps spin down, whatever the value does.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '60px' : '110px';
  const flow = document.createElement('number-flow');
  // Receives the previous and the new value, returns +1, 0 or -1 (any number is allowed).
  flow.trend = (oldValue, value) => (Math.abs(value - oldValue) >= 100 ? 1 : -1);
  const code = document.createElement('div');
  code.className = 'code';
  col.append(flow, code);
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    const was = Number(flow.value ?? value);
    flow.update(value);
    code.textContent = `|${value} - ${was}| = ${Math.abs(value - was)}  ->  trend ${flow.computedTrend}`;
    stage.info(`flow.update(${value})\ncomputedTrend = ${flow.computedTrend}`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(VALUES[++n % VALUES.length]!));
    stage.say('trend: (old, new) => number');
  } else {
    stage.say('trend = (oldValue, value) => (Math.abs(value - oldValue) >= 100 ? 1 : -1)');
    stage.button('+20', { onClick: () => show(Number(flow.value) + 20) });
    stage.button('-20', { onClick: () => show(Math.max(0, Number(flow.value) - 20)) });
    stage.button('+250', { onClick: () => show(Number(flow.value) + 250) });
    stage.button('-250', { onClick: () => show(Math.max(0, Number(flow.value) - 250)) });
  }

  return stage.dispose;
};

export default mount;
