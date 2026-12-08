// The same values sent to a flow with the continuous plugin and one without
import 'number-flow';
// The docs write from 'number-flow', but its types miss the plugin exports in 0.6.2.
import { continuous } from 'number-flow/plugins';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [120, 874, 402, 999, 15, 642, 307];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: continuous. Right: plain. Same value, same trend.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '46px' : '82px';
  stage.root.append(box);

  const withPlugin = document.createElement('number-flow');
  withPlugin.plugins = [continuous];
  const without = document.createElement('number-flow');

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = 'continuous';
  left.append(withPlugin, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = 'no plugin';
  right.append(without, rightTag);
  box.append(left, right);

  let index = 0;
  withPlugin.update(VALUES[0]);
  without.update(VALUES[0]);

  const go = (value: number) => {
    withPlugin.update(value);
    without.update(value);
    stage.info(`both flows <- ${value}`);
  };
  stage.every(2200, () => {
    index = (index + 1) % VALUES.length;
    go(VALUES[index]!);
  });
  stage.button('Random', { onClick: () => go(Math.floor(Math.random() * 1000)) });

  stage.say('Continuous (left) passes through in-between numbers');
  return stage.dispose;
};

export default mount;
