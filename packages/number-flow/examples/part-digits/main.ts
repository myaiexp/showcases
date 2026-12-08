// Integer and fraction digits told apart with ::part(integer-digit) and ::part(fraction-digit)
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [3.14159, 271.828, 1618.034, 0.5772, 42.0, 12.5];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both parts are also "digit", so ::part(digit) styles all of them.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '46px' : '84px';

  const flow = document.createElement('number-flow');
  flow.format = { minimumFractionDigits: 3, maximumFractionDigits: 3 };
  const legend = document.createElement('div');
  legend.className = 'legend';
  const intKey = document.createElement('span');
  intKey.dataset.kind = 'int';
  intKey.textContent = 'integer-digit';
  const fracKey = document.createElement('span');
  fracKey.dataset.kind = 'frac';
  fracKey.textContent = 'fraction-digit';
  legend.append(intKey, fracKey);
  box.append(flow, legend);
  stage.root.append(box);

  let index = 0;
  flow.update(VALUES[0]);
  const next = () => {
    index = (index + 1) % VALUES.length;
    flow.update(VALUES[index]);
  };
  stage.every(2000, next);
  stage.button('Next value', { onClick: next });

  stage.say('Integer digits white, fraction digits amber');
  return stage.dispose;
};

export default mount;
