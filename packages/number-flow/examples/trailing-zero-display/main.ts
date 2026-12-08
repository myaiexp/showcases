// Trailing zero display: stripIfInteger drops .00 from whole amounts, auto keeps it
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [12.5, 20, 7.99, 100, 3.5, 48];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Whole amounts lose their cents in the second row; 12.50 and 7.99 keep them.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '21px' : '60px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '13em';

  const make = (label: string, trailingZeroDisplay: 'auto' | 'stripIfInteger'): HTMLElementTagNameMap['number-flow'] => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.format = { style: 'currency', currency: 'USD', trailingZeroDisplay };
    line.append(tag, flow);
    col.append(line);
    return flow;
  };
  const auto = make("'auto'", 'auto');
  const strip = make("'stripIfInteger'", 'stripIfInteger');
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    auto.update(value);
    strip.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(VALUES[++n % VALUES.length]!));
    stage.say('trailingZeroDisplay');
  } else {
    stage.say('The ".00" fades out whenever the price becomes a whole number.');
    stage.button('Next price', { onClick: () => show(VALUES[++n % VALUES.length]!) });
    stage.button('Whole', { onClick: () => show(Math.floor(Math.random() * 500)) });
    stage.button('With cents', { onClick: () => show(Math.floor(Math.random() * 50_000) / 100 + 0.01) });
  }

  return stage.dispose;
};

export default mount;
