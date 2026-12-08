// Currency display: the same amount with currencyDisplay symbol, narrowSymbol, code and name
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const DISPLAYS = ['symbol', 'narrowSymbol', 'code', 'name'] as const;
const AMOUNTS = [1235, 48, 9120, 760, 15400];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One CAD amount, four currencyDisplay values.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '11px' : '28px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '30em';

  const flows = DISPLAYS.map((display) => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = display;
    const flow = document.createElement('number-flow');
    flow.locales = 'en-US';
    flow.format = { style: 'currency', currency: 'CAD', currencyDisplay: display, maximumFractionDigits: 0 };
    line.append(tag, flow);
    col.append(line);
    return flow;
  });
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    for (const flow of flows) flow.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(AMOUNTS[0]!);

  if (stage.preview) {
    stage.every(1600, () => show(AMOUNTS[++n % AMOUNTS.length]!));
    stage.say('currencyDisplay');
  } else {
    stage.say("symbol 'CA$', narrowSymbol '$', code 'CAD', name 'Canadian dollars'.");
    stage.button('Next amount', { onClick: () => show(AMOUNTS[++n % AMOUNTS.length]!) });
    stage.button('Random', { onClick: () => show(Math.floor(Math.random() * 100_000)) });
  }

  return stage.dispose;
};

export default mount;
