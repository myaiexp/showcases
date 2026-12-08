// Price per month: currency format with stripIfInteger and numberSuffix '/mo', as in the docs
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const PRICES = [9, 19.5, 49, 99, 249.99, 12];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The suffix is styled through number-flow::part(suffix).' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '54px' : '104px';
  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' };
  flow.numberSuffix = '/mo';
  col.append(flow);
  stage.root.append(col);

  let n = 0;
  const show = (price: number): void => {
    flow.update(price);
    stage.info(`flow.update(${price})`);
  };
  show(PRICES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(PRICES[++n % PRICES.length]!));
    stage.say("numberSuffix: '/mo'");
  } else {
    stage.say('Whole prices drop their cents; the /mo suffix stays put and shrinks to a quiet label.');
    stage.button('Next price', { onClick: () => show(PRICES[++n % PRICES.length]!) });
    stage.button('Random', { onClick: () => show(Math.round(Math.random() * 30_000) / 100) });
  }

  return stage.dispose;
};

export default mount;
