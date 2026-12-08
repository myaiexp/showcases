// Opacity timing: opacityTiming controls how long symbols such as the compact suffix fade
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [900, 1_500, 2_400_000, 740, 3_100_000_000, 12_000];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Compact notation swaps symbols (K, M, B). Left fades them in 150 ms, right in 2400 ms.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '26px' : '64px';

  const make = (label: string, duration: number): HTMLElementTagNameMap['number-flow'] => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.format = { notation: 'compact' };
    flow.opacityTiming = { duration, easing: 'ease-out' };
    cell.append(tag, flow);
    row.append(cell);
    return flow;
  };
  const quick = make('150 ms', 150);
  const slow = make('2400 ms', 2400);
  stage.root.append(row);

  let n = 0;
  const show = (value: number): void => {
    quick.update(value);
    slow.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(2800, () => show(VALUES[++n % VALUES.length]!));
    stage.say('opacityTiming');
  } else {
    stage.say('The suffix on the right lingers and ghosts in while the digits finish quickly.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
