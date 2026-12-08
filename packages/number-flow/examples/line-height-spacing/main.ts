// line-height on <number-flow> changes the spacing between digits while they spin
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change line-height, then press Spin: the digits pass each other further apart.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '54px' : '90px';
  stage.root.append(box);

  const tight = document.createElement('number-flow');
  tight.style.lineHeight = '0.85';
  tight.trend = 1;
  const loose = document.createElement('number-flow');
  loose.style.lineHeight = '1.4';
  loose.trend = 1;

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = 'line-height: 0.85';
  left.append(tight, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = 'line-height: 1.4';
  right.append(loose, rightTag);
  box.append(left, right);

  let value = 12;
  tight.update(value);
  loose.update(value);
  const spin = () => {
    value = (value + 20 + Math.floor(Math.random() * 40)) % 100;
    tight.update(value);
    loose.update(value);
  };
  stage.every(2000, spin);

  stage.slider('line-height', {
    min: 0.6,
    max: 2,
    step: 0.05,
    value: 1.4,
    onInput: (v) => {
      loose.style.lineHeight = String(v);
      rightTag.textContent = `line-height: ${v}`;
      stage.info(`right flow: line-height ${v}`);
    },
  });
  stage.button('Spin', { onClick: spin });

  stage.say('Tighter line-height, tighter spin');
  return stage.dispose;
};

export default mount;
