// Transform timing: transformTiming sets how long the layout slides, and the spin when spinTiming is unset
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const DURATIONS = [200, 900, 2200];
const VALUES = [8, 12_480, 305, 99_000, 47, 6_150];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Same values, three transformTiming durations. The width changes make the slide visible.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '22px' : '46px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '14em';

  const flows = DURATIONS.map((duration) => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = `${duration} ms`;
    const flow = document.createElement('number-flow');
    // Replacing transformTiming replaces its easing too, so name one.
    flow.transformTiming = { duration, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    line.append(tag, flow);
    col.append(line);
    return flow;
  });
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    for (const flow of flows) flow.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(2600, () => show(VALUES[++n % VALUES.length]!));
    stage.say('transformTiming.duration');
  } else {
    stage.say('The slide and the spin both take the configured duration: 200, 900 and 2200 ms.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
