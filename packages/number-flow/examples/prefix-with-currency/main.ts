// Prefix with currency: numberPrefix 'from ' before a currency value, swapped for other words
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const PREFIXES = ['from ', 'from ', 'only ', 'up to '];
const PRICES = [29, 49, 129, 899, 15];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The prefix sits before the currency sign and is faded like any other symbol.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '40px' : '84px';
  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };
  col.append(flow);
  stage.root.append(col);

  let n = 0;
  const show = (prefix: string, price: number): void => {
    flow.numberPrefix = prefix;
    flow.update(price);
    stage.info(`flow.numberPrefix = '${prefix}'\nflow.update(${price})`);
  };
  show(PREFIXES[0]!, PRICES[0]!);

  if (stage.preview) {
    stage.every(1500, () => {
      n++;
      show(PREFIXES[n % PREFIXES.length]!, PRICES[n % PRICES.length]!);
    });
    stage.say("numberPrefix: 'from '");
  } else {
    stage.say("'from $29' reads as a starting price; the prefix animates like a symbol.");
    stage.select('prefix', {
      options: [
        { value: 'from ', label: 'from' },
        { value: 'only ', label: 'only' },
        { value: 'up to ', label: 'up to' },
        { value: '', label: '(none)' },
      ],
      onChange: (prefix) => show(prefix, Number(flow.value)),
    });
    stage.button('Next price', { onClick: () => show(flow.numberPrefix ?? '', PRICES[++n % PRICES.length]!) });
  }

  return stage.dispose;
};

export default mount;
