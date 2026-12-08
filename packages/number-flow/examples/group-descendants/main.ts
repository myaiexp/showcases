// Flows nested at different depths inside one group all stay in sync
import 'number-flow';
import 'number-flow/group';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNTS = [9, 98, 1024, 87, 12000, 450];
const PRICES = [4.5, 29, 119.99, 8.25, 999, 61];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Nothing here is a direct child of the group except the first box.' });
  const group = document.createElement('number-flow-group');
  group.className = 'tree';
  group.style.fontSize = stage.preview ? '22px' : '40px';

  // depth 3: group > outer > middle > inner > flow
  const outer = document.createElement('div');
  outer.className = 'box d1';
  const middle = document.createElement('div');
  middle.className = 'box d2';
  const inner = document.createElement('div');
  inner.className = 'box d3';
  const count = document.createElement('number-flow');
  count.format = { useGrouping: false };
  inner.append(count);
  middle.append(inner);
  outer.append(middle);

  // depth 2: group > outer2 > flow, in another branch
  const outer2 = document.createElement('div');
  outer2.className = 'box d1';
  const middle2 = document.createElement('div');
  middle2.className = 'box d2';
  const price = document.createElement('number-flow');
  price.format = { style: 'currency', currency: 'USD' };
  middle2.append(price);
  outer2.append(middle2);

  group.append(outer, outer2);
  stage.root.append(group);

  count.update(COUNTS[0]);
  price.update(PRICES[0]);

  let index = 0;
  const next = () => {
    index = (index + 1) % COUNTS.length;
    count.update(COUNTS[index]);
    price.update(PRICES[index]);
  };
  stage.every(2200, next);
  stage.button('Next value', { onClick: next });
  stage.info('group > div > div > div > number-flow\ngroup > div > div > number-flow');

  stage.say('Descendants at any depth join the group');
  return stage.dispose;
};

export default mount;
