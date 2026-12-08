// Plural suffix: numberSuffix ' item' or ' items' from Intl.PluralRules, fading as the count crosses 1
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const COUNTS = [5, 3, 2, 1, 2, 7, 1, 0, 12];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Cross 1 and the trailing "s" appears or disappears with the count.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '48px' : '96px';
  const flow = document.createElement('number-flow');
  flow.format = { maximumFractionDigits: 0 };
  col.append(flow);
  stage.root.append(col);

  const rules = new Intl.PluralRules('en-US');
  let count = COUNTS[0]!;
  const show = (next: number): void => {
    count = Math.max(0, next);
    flow.numberSuffix = rules.select(count) === 'one' ? ' item' : ' items';
    flow.update(count);
    stage.info(`flow.numberSuffix = '${flow.numberSuffix}'\nflow.update(${count})`);
  };
  show(count);

  if (stage.preview) {
    stage.every(1300, (i) => show(COUNTS[(i + 1) % COUNTS.length]!));
    stage.say('numberSuffix from Intl.PluralRules');
  } else {
    stage.say('The suffix comes from Intl.PluralRules.select(count): "one" gets the singular.');
    stage.button('-1', { onClick: () => show(count - 1) });
    stage.button('+1', { onClick: () => show(count + 1) });
    stage.button('Random', { onClick: () => show(Math.floor(Math.random() * 20)) });
  }

  return stage.dispose;
};

export default mount;
