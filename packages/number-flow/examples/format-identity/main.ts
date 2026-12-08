// Format identity: format is compared by identity, so mutating it in place does nothing
import 'number-flow';
import type { Format } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both sides get currency = next code, then update(). Only the right side assigns a new object.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '16px' : '42px';

  const make = (label: string): { flow: HTMLElementTagNameMap['number-flow']; code: HTMLDivElement } => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    const code = document.createElement('div');
    code.className = 'code';
    cell.append(tag, flow, code);
    row.append(cell);
    return { flow, code };
  };
  const left = make('in place');
  const right = make('new object');
  stage.root.append(row);

  const leftFormat: Format = { style: 'currency', currency: 'USD' };
  left.flow.format = leftFormat;
  right.flow.format = { style: 'currency', currency: 'USD' };
  left.flow.update(1234.5);
  right.flow.update(1234.5);
  left.code.textContent = right.code.textContent = 'currency: USD';

  let n = 0;
  const next = (): void => {
    const currency = CURRENCIES[++n % CURRENCIES.length]!;
    // Same object, new field: the cached Intl.NumberFormat is kept, so nothing changes.
    leftFormat.currency = currency;
    left.flow.update();
    // A new object: update() sees a different identity and builds a new Intl.NumberFormat.
    right.flow.format = { style: 'currency', currency };
    right.flow.update();
    left.code.textContent = `currency: ${currency}`;
    right.code.textContent = `currency: ${currency}`;
    stage.info(`currency = ${currency}\nleft  shows ${left.flow.shadowRoot?.textContent ?? ''}\nright format object is new`);
  };

  if (stage.preview) {
    stage.every(1700, next);
    stage.say('left is stale, right updates');
  } else {
    stage.say('The left flow keeps its old Intl.NumberFormat even though its format object now says something else.');
    stage.button('Next currency', { onClick: next });
  }

  return stage.dispose;
};

export default mount;
