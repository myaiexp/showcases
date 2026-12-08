// Percent style: format { style: 'percent' } takes a fraction and rolls it with a progress bar
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const FRACTIONS = [0.07, 0.42, 0.995, 0.23, 0.68, 1];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'update() gets a fraction (0.42); the percent style multiplies it by 100.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '56px' : '104px';
  const flow = document.createElement('number-flow');
  flow.format = { style: 'percent', maximumFractionDigits: 1 };
  const track = document.createElement('div');
  track.className = 'track';
  const fill = document.createElement('div');
  fill.className = 'fill';
  track.append(fill);
  col.append(flow, track);
  stage.root.append(col);

  const show = (fraction: number): void => {
    flow.update(fraction);
    fill.style.width = `${fraction * 100}%`;
    stage.info(`flow.update(${fraction})`);
  };
  show(FRACTIONS[0]!);

  if (stage.preview) {
    stage.every(1500, (i) => show(FRACTIONS[(i + 1) % FRACTIONS.length]!));
    stage.say("style: 'percent'");
  } else {
    stage.say('The bar and the number follow the same fraction.');
    stage.slider('progress', {
      min: 0,
      max: 1,
      step: 0.005,
      value: 0.07,
      format: (v) => v.toFixed(3),
      onInput: show,
    });
    stage.button('Random', { onClick: () => show(Math.round(Math.random() * 1000) / 1000) });
  }

  return stage.dispose;
};

export default mount;
