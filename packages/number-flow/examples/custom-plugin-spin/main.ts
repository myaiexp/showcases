// A custom Plugin: getDelta adds whole extra loops (digit.length faces each) to every spin
import 'number-flow';
// The docs write from 'number-flow', but its types miss the plugin exports in 0.6.2.
import type { Plugin } from 'number-flow/plugins';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [48, 91, 17, 63, 5, 70];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Set how many extra full loops each changed digit spins.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '50px' : '84px';
  stage.root.append(box);

  let loops = 2;
  // getDelta(value, prev, digit): faces to travel. Returning nothing falls back to the default.
  const extraSpin: Plugin = {
    getDelta(value, prev, digit) {
      const diff = value - prev;
      if (!diff) return;
      return diff + Math.sign(diff) * digit.length * loops;
    },
  };

  const spun = document.createElement('number-flow');
  spun.plugins = [extraSpin];
  const plain = document.createElement('number-flow');

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = 'extra spin';
  left.append(spun, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = 'default';
  right.append(plain, rightTag);
  box.append(left, right);

  let index = 0;
  spun.update(VALUES[0]);
  plain.update(VALUES[0]);

  const go = (value: number) => {
    spun.update(value);
    plain.update(value);
    stage.info(`getDelta adds sign(diff) * digit.length * ${loops} to each changed digit\nboth flows <- ${value}`);
  };
  stage.every(2600, () => {
    index = (index + 1) % VALUES.length;
    go(VALUES[index]!);
  });

  stage.slider('Extra loops', {
    min: 0,
    max: 4,
    step: 1,
    value: loops,
    onInput: (v) => (loops = v),
  });
  stage.button('Random', { onClick: () => go(Math.floor(Math.random() * 100)) });

  stage.say('Same values, one extra loop per digit on the left');
  return stage.dispose;
};

export default mount;
