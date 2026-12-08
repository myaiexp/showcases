// Spin timing: spinTiming unset falls back to transformTiming, so setting it splits spin from slide
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [8, 12_480, 305, 99_000, 47, 6_150];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both have transformTiming 1800 ms. Only the right one sets spinTiming (250 ms).' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '20px' : '42px';

  const make = (label: string): HTMLElementTagNameMap['number-flow'] => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.transformTiming = { duration: 1800, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    cell.append(tag, flow);
    row.append(cell);
    return flow;
  };
  const fallback = make('spin unset');
  const split = make('spin 250 ms');
  split.spinTiming = { duration: 250, easing: 'ease-out' };
  stage.root.append(row);

  let n = 0;
  const show = (value: number): void => {
    fallback.update(value);
    split.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(2800, () => show(VALUES[++n % VALUES.length]!));
    stage.say('spinTiming vs transformTiming');
  } else {
    stage.say('Left: digits spin for the full 1800 ms. Right: digits spin fast while the layout still glides slowly.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
