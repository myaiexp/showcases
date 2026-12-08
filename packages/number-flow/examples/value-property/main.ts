// Value readback: flow.value and flow.computedTrend after each update()
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The readout is read straight from the element after each update().' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '54px' : '100px';
  const flow = document.createElement('number-flow');
  flow.format = { maximumFractionDigits: 0 };
  const state = document.createElement('div');
  state.className = 'state';
  col.append(flow, state);
  stage.root.append(col);

  const read = (): void => {
    const arrow = flow.computedTrend === 1 ? 'up' : flow.computedTrend === -1 ? 'down' : '-';
    state.textContent = `value ${flow.value}   trend ${flow.computedTrend ?? '-'} (${arrow})`;
    stage.info(
      `flow.value         = ${flow.value}\nflow.computedTrend = ${flow.computedTrend}\nflow.created       = ${flow.created}`,
    );
  };

  const set = (value: number): void => {
    flow.update(value);
    read();
  };

  set(5000);

  if (stage.preview) {
    const values = [8120, 2300, 6412, 940, 7777];
    stage.every(1600, (i) => set(values[i % values.length]!));
    stage.say('flow.value, flow.computedTrend');
  } else {
    stage.say('value holds what you last passed to update(); computedTrend is +1 going up, -1 going down.');
    stage.button('Random', { onClick: () => set(Math.floor(Math.random() * 10_000)) });
    stage.button('+250', { onClick: () => set(Number(flow.value) + 250) });
    stage.button('-250', { onClick: () => set(Math.max(0, Number(flow.value) - 250)) });
    stage.button('update() with no argument', { onClick: () => set(Number(flow.value)) });
  }

  return stage.dispose;
};

export default mount;
