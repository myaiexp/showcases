// Staggered delay: EffectTiming.delay grows across a row of flows so they move one after another
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNT = 5;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Flow i has delay i x 140 ms on both transformTiming and spinTiming.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '26px' : '70px';

  const flows = Array.from({ length: COUNT }, (_, i) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const flow = document.createElement('number-flow');
    flow.format = { minimumIntegerDigits: 2 };
    const timing = { duration: 800, delay: i * 140, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    flow.transformTiming = timing;
    flow.spinTiming = timing;
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = `${timing.delay} ms`;
    cell.append(flow, tag);
    row.append(cell);
    return flow;
  });
  stage.root.append(row);

  const roll = (): void => {
    const values = flows.map(() => Math.floor(Math.random() * 100));
    flows.forEach((flow, i) => flow.update(values[i]));
    stage.info(`values ${values.join(', ')}`);
  };
  flows.forEach((flow) => flow.update(0));

  if (stage.preview) {
    stage.every(2000, roll);
    stage.say('timing.delay stepped per flow');
  } else {
    stage.say('Every flow gets a new random value at once; the delay makes them land left to right.');
    stage.button('Roll', { onClick: roll });
  }

  return stage.dispose;
};

export default mount;
