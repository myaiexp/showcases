// Update basics: flow.update(n) rolls every changed digit to its new value
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each button calls flow.update(n) with a new number.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '60px' : '110px';
  const flow = document.createElement('number-flow');
  col.append(flow);
  stage.root.append(col);

  // The element is in the page, so the first update() sets the value and later ones animate.
  let n = 128;
  flow.update(n);

  const set = (next: number): void => {
    n = next;
    flow.update(n);
    stage.info(`flow.update(${n})`);
  };

  if (stage.preview) {
    const values = [1024, 57, 9300, 410, 66];
    stage.every(1500, (i) => flow.update(values[i % values.length]));
    stage.say('flow.update(n)');
  } else {
    stage.say('The first update() sets 128; every later call animates.');
    stage.info('flow.update(128)');
    stage.button('+1', { onClick: () => set(n + 1) });
    stage.button('+10', { onClick: () => set(n + 10) });
    stage.button('×2', { onClick: () => set(Math.min(n * 2, 99_999_999)) });
    stage.button('Random', { onClick: () => set(Math.floor(Math.random() * 100_000)) });
  }

  return stage.dispose;
};

export default mount;
