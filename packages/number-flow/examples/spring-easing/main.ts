// Spring easing: a hand-written linear(...) spring as transformTiming easing overshoots and settles
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// A damped spring sampled at 48 steps: it overshoots to about 1.2, then settles on 1.
const SPRING =
  'linear(0,0.03,0.111,0.227,0.364,0.511,0.656,0.791,0.911,1.011,1.09,1.148,1.185,1.204,1.207,1.198,1.178,1.153,1.123,1.093,1.063,1.036,1.012,0.992,0.977,0.967,0.96,0.957,0.957,0.96,0.964,0.97,0.976,0.983,0.989,0.994,0.999,1.003,1.005,1.007,1.009,1.009,1.009,1.008,1.007,1.006,1.005,1.003,1)';
const VALUES = [8, 12_480, 305, 99_000, 47, 6_150];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: the default easing. Right: a linear() spring that overshoots.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '20px' : '44px';

  const make = (label: string, easing?: string): HTMLElementTagNameMap['number-flow'] => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    if (easing) flow.transformTiming = { duration: 1400, easing };
    cell.append(tag, flow);
    row.append(cell);
    return flow;
  };
  const plain = make('default');
  const spring = make('spring', SPRING);
  stage.root.append(row);

  let n = 0;
  const show = (value: number): void => {
    plain.update(value);
    spring.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(2200, () => show(VALUES[++n % VALUES.length]!));
    stage.say("easing: 'linear(...)' spring");
  } else {
    stage.say('The spring overshoots its target by 20% before it settles.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
