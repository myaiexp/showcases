// continuous has no effect when trend is 0: the right flow ignores its plugin
import 'number-flow';
// The docs write from 'number-flow', but its types miss the plugin exports in 0.6.2.
import { continuous } from 'number-flow/plugins';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [4821, 5309, 6747, 7102, 8265, 9418];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both have plugins = [continuous]; only the trend differs.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '38px' : '72px';
  stage.root.append(box);

  const up = document.createElement('number-flow');
  up.format = { useGrouping: false };
  up.plugins = [continuous];
  up.trend = 1;

  const zero = document.createElement('number-flow');
  zero.format = { useGrouping: false };
  zero.plugins = [continuous];
  zero.trend = 0;

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = 'trend: 1';
  left.append(up, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = 'trend: 0';
  right.append(zero, rightTag);
  box.append(left, right);

  let index = 0;
  up.update(VALUES[0]);
  zero.update(VALUES[0]);

  const go = (value: number) => {
    up.update(value);
    zero.update(value);
    stage.info(`both flows <- ${value}\nleft.computedTrend = ${up.computedTrend}, right.computedTrend = ${zero.computedTrend}`);
  };
  stage.every(2200, () => {
    index = (index + 1) % VALUES.length;
    go(VALUES[index]!);
  });
  stage.button('Random', { onClick: () => go(1000 + Math.floor(Math.random() * 9000)) });

  stage.say('Trend 0 switches the continuous plugin off');
  return stage.dispose;
};

export default mount;
