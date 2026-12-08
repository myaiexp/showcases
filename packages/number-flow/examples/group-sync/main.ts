// Two flows that push each other: a plain row beside the same row in a <number-flow-group>
import 'number-flow';
import 'number-flow/group';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNTS = [9, 98, 1024, 87, 12000, 450];
const PRICES = [4.5, 29, 119.99, 8.25, 999, 61];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'When the count grows a digit, the price next to it has to move: watch the right edge.' });
  const box = document.createElement('div');
  box.className = 'rows';
  box.style.fontSize = stage.preview ? '22px' : '40px';
  stage.root.append(box);

  const pairs: { count: HTMLElementTagNameMap['number-flow']; price: HTMLElementTagNameMap['number-flow'] }[] = [];

  const build = (host: HTMLElement, label: string) => {
    const row = document.createElement('div');
    row.className = 'line';
    const tag = document.createElement('code');
    tag.textContent = label;
    const count = document.createElement('number-flow');
    count.format = { useGrouping: false };
    count.numberSuffix = ' x';
    const price = document.createElement('number-flow');
    price.format = { style: 'currency', currency: 'USD' };
    host.append(count, price);
    row.append(tag, host);
    box.append(row);
    count.update(COUNTS[0]);
    price.update(PRICES[0]);
    pairs.push({ count, price });
  };

  // Without a group: the two flows animate independently.
  build(document.createElement('div'), 'no group');
  // With a group: any flow inside it syncs with the others when one updates.
  build(document.createElement('number-flow-group'), 'number-flow-group');

  let index = 0;
  const next = () => {
    index = (index + 1) % COUNTS.length;
    for (const pair of pairs) {
      pair.count.update(COUNTS[index]);
      pair.price.update(PRICES[index]);
    }
  };
  stage.every(2200, next);
  stage.button('Next value', { onClick: next });

  stage.say('Same updates; the grouped row slides in step');
  return stage.dispose;
};

export default mount;
