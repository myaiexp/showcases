// Two seconds counters: digits { 1: { max: 5 } } makes 59 to 00 roll forward in one step
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Both counters use trend 1 (always up). Watch the tens digit at 59 to 00.',
  });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '44px' : '72px';
  stage.root.append(box);

  // Left: the tens digit (position 1) only counts 0 to 5.
  const withDigits = document.createElement('number-flow');
  withDigits.format = { minimumIntegerDigits: 2 };
  withDigits.numberPrefix = ':';
  withDigits.trend = 1;
  withDigits.digits = { 1: { max: 5 } }; // read when the digit is created: set before update()

  // Right: the default, every digit has ten faces.
  const plain = document.createElement('number-flow');
  plain.format = { minimumIntegerDigits: 2 };
  plain.numberPrefix = ':';
  plain.trend = 1;

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = '{ 1: { max: 5 } }';
  left.append(withDigits, leftTag);

  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = 'no digits';
  right.append(plain, rightTag);

  box.append(left, right);

  let seconds = stage.preview ? 55 : 57;
  withDigits.update(seconds);
  plain.update(seconds);

  const tick = (step: number) => {
    seconds = (seconds + step) % 60;
    withDigits.update(seconds);
    plain.update(seconds);
  };

  let running = true;
  stage.every(1200, () => {
    if (running) tick(1);
  });

  stage.toggle('Run', { checked: true, onChange: (on) => (running = on) });
  stage.button('+1 s', { onClick: () => tick(1) });
  stage.button('Jump to :59', {
    onClick: () => {
      seconds = 59;
      withDigits.update(seconds);
      plain.update(seconds);
    },
  });

  stage.say('Same counter, same trend: only the left tens digit takes the short way round');
  return stage.dispose;
};

export default mount;
