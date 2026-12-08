// numberSuffix "/mo" styled through number-flow::part(suffix)
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const PRICES = [9, 24, 49.5, 129, 15];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The part rule lives in this example\'s style.css, not in JavaScript.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.dataset.styled = '';
  box.style.fontSize = stage.preview ? '54px' : '92px';

  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' };
  flow.numberSuffix = '/mo';
  const code = document.createElement('pre');
  code.textContent = 'number-flow::part(suffix) {\n  margin-left: .0625em;\n  font-weight: normal;\n  font-size: 0.75em;\n  color: var(--muted);\n}';
  box.append(flow);
  if (!stage.preview) box.append(code);
  stage.root.append(box);

  let index = 0;
  flow.update(PRICES[0]);
  const next = () => {
    index = (index + 1) % PRICES.length;
    flow.update(PRICES[index]);
  };
  stage.every(2000, next);
  stage.button('Next price', { onClick: next });
  stage.toggle('Style the suffix part', {
    checked: true,
    onChange: (on) => {
      if (on) box.dataset.styled = '';
      else delete box.dataset.styled;
    },
  });

  stage.say('numberSuffix = "/mo", styled with ::part(suffix)');
  return stage.dispose;
};

export default mount;
