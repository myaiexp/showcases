// A live market board: prices, changes and percentages roll and recolour as quotes tick
import 'number-flow';
import 'number-flow/group';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const QUOTES = [
  { symbol: 'AURA', price: 182.4 },
  { symbol: 'BOLT', price: 41.07 },
  { symbol: 'CRUX', price: 1288.1 },
  { symbol: 'DUNE', price: 7.92 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A new quote arrives every 1.6 s. Each row is one <number-flow-group>.' });
  const board = document.createElement('div');
  board.className = 'board';
  board.style.fontSize = stage.preview ? '12px' : '22px';
  stage.root.append(board);

  const rows = QUOTES.slice(0, stage.preview ? 3 : 4).map((quote) => {
    // One group per row: when the price grows a digit, the change and percent move with it.
    const row = document.createElement('number-flow-group');
    row.className = 'row';
    const symbol = document.createElement('span');
    symbol.className = 'symbol';
    symbol.textContent = quote.symbol;

    const price = document.createElement('number-flow');
    price.className = 'price';
    price.format = { style: 'currency', currency: 'USD' };

    const change = document.createElement('number-flow');
    change.className = 'change';
    change.format = { signDisplay: 'always', minimumFractionDigits: 2, maximumFractionDigits: 2 };

    const percent = document.createElement('number-flow');
    percent.className = 'percent';
    percent.format = { style: 'percent', signDisplay: 'exceptZero', minimumFractionDigits: 2 };

    row.append(symbol, price, change, percent);
    board.append(row);

    // The first update() sets the value without animating.
    price.update(quote.price);
    change.update(0);
    percent.update(0);
    return { quote, row, price, change, percent, open: quote.price };
  });

  stage.every(1600, () => {
    for (const r of rows) {
      const step = r.quote.price * (Math.random() - 0.48) * 0.03;
      const next = Math.max(0.5, Math.round((r.quote.price + step) * 100) / 100);
      r.row.dataset.trend = next >= r.open ? 'up' : 'down';
      r.quote.price = next;
      r.price.update(next);
      r.change.update(next - r.open);
      r.percent.update((next - r.open) / r.open);
    }
  });

  stage.say('Prices, changes and percentages roll as quotes tick');
  return stage.dispose;
};

export default mount;
