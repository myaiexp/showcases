// An order: line totals, subtotal, tax and total in one <number-flow-group>
import 'number-flow';
import 'number-flow/group';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const ITEMS = [
  { name: 'Keyboard', price: 89, qty: 1 },
  { name: 'Monitor', price: 329.5, qty: 1 },
  { name: 'Cable', price: 7.25, qty: 2 },
];
const TAX = 0.08;
const USD = { style: 'currency', currency: 'USD' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change a quantity: line total, subtotal, tax and total all move together.' });
  const items = ITEMS.slice(0, stage.preview ? 2 : 3).map((item) => ({ ...item }));

  const order = document.createElement('number-flow-group');
  order.className = 'order';
  order.style.fontSize = stage.preview ? '13px' : '20px';
  stage.root.append(order);

  const lines = items.map((item) => {
    const row = document.createElement('div');
    row.className = 'line';
    const name = document.createElement('span');
    name.textContent = item.name;
    const qty = document.createElement('number-flow');
    qty.numberPrefix = 'x';
    const total = document.createElement('number-flow');
    total.format = USD;
    row.append(name, qty, total);
    order.append(row);
    qty.update(item.qty);
    total.update(item.qty * item.price);
    return { item, qty, total };
  });

  const sums = ['Subtotal', 'Tax 8%', 'Total'].map((label) => {
    const row = document.createElement('div');
    row.className = 'sum';
    const name = document.createElement('span');
    name.textContent = label;
    const value = document.createElement('number-flow');
    value.format = USD;
    row.append(name, value);
    order.append(row);
    return value;
  });
  const [subtotal, tax, total] = sums as [HTMLElementTagNameMap['number-flow'], HTMLElementTagNameMap['number-flow'], HTMLElementTagNameMap['number-flow']];
  sums[2]!.parentElement!.classList.add('grand');

  const refresh = (animate: boolean) => {
    const sub = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    if (animate) for (const line of lines) {
      line.qty.update(line.item.qty);
      line.total.update(line.item.qty * line.item.price);
    }
    subtotal.update(sub);
    tax.update(sub * TAX);
    total.update(sub * (1 + TAX));
    stage.info(items.map((i) => `${i.name}: ${i.qty} x ${i.price}`).join('\n') + `\nsubtotal ${sub.toFixed(2)}`);
  };
  refresh(false);

  const bump = (index: number, by: number) => {
    const item = items[index % items.length]!;
    item.qty = Math.max(0, Math.min(120, item.qty + by));
    refresh(true);
  };
  let step = 0;
  stage.every(1900, () => {
    const jump = [8, 40, -3, 70, -90][step % 5]!;
    bump(step++, jump);
  });
  items.forEach((item, i) => {
    stage.button(`${item.name} +10`, { onClick: () => bump(i, 10) });
    stage.button(`${item.name} -5`, { onClick: () => bump(i, -5) });
  });

  stage.say('Every flow in the order is inside one group');
  return stage.dispose;
};

export default mount;
