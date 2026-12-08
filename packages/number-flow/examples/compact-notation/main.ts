// Compact notation: format { notation: 'compact' } rolls 1.2K into 1.2M with the suffix fading
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the slider across magnitudes: the K, M and B suffixes swap as the number grows.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '60px' : '110px';
  const flow = document.createElement('number-flow');
  flow.format = { notation: 'compact' };
  const code = document.createElement('div');
  code.className = 'code';
  code.textContent = "format = { notation: 'compact' }";
  col.append(flow, code);
  stage.root.append(col);

  flow.update(950);

  if (stage.preview) {
    const values = [1_240, 15_300, 2_400_000, 38_000_000, 1_200_000_000, 740];
    stage.every(1500, (i) => flow.update(values[i % values.length]));
    stage.say("notation: 'compact'");
  } else {
    stage.say('Compact notation shortens thousands, millions and billions to K, M and B.');
    stage.slider('magnitude', {
      min: 0,
      max: 10,
      step: 0.05,
      value: 2.9,
      format: (v) => `10^${v.toFixed(2)}`,
      onInput: (v) => {
        const value = Math.round(10 ** v);
        flow.update(value);
        stage.info(`flow.update(${value})`);
      },
    });
    stage.button('1.2K', { onClick: () => flow.update(1234) });
    stage.button('3.4M', { onClick: () => flow.update(3_400_000) });
    stage.button('5.6B', { onClick: () => flow.update(5_600_000_000) });
  }

  return stage.dispose;
};

export default mount;
