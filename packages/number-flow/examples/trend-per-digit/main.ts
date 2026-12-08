// Trend Per Digit: trend = 0, so the digits each go their own way: up if that digit grows, down if it shrinks
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1000, 450, 2800, 960, 1730, 90, 2450];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The values go up and down; trend = 0 decides the spin direction.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '60px' : '110px';
  const flow = document.createElement('number-flow');
  flow.trend = 0;
  const code = document.createElement('div');
  code.className = 'code';
  col.append(flow, code);
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    const was = Number(flow.value ?? value);
    flow.update(value);
    code.textContent = `trend = 0   ${value > was ? 'value up' : value < was ? 'value down' : 'first value'}`;
    stage.info(`flow.trend = 0\nflow.update(${value})\ncomputedTrend = ${flow.computedTrend}`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(VALUES[++n % VALUES.length]!));
    stage.say('trend = 0');
  } else {
    stage.say('each go their own way: up if that digit grows, down if it shrinks');
    stage.button('+400', { onClick: () => show(Number(flow.value) + 400) });
    stage.button('-400', { onClick: () => show(Math.max(0, Number(flow.value) - 400)) });
    stage.button('Random', { onClick: () => show(Math.floor(Math.random() * 3000)) });
  }

  return stage.dispose;
};

export default mount;
