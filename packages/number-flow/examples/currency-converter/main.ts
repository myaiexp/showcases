// A currency converter: one amount shown in six currencies, each formatted for its own locale
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// Made-up rates per US dollar, for the demo only.
const TARGETS = [
  { currency: 'EUR', locales: 'de-DE', rate: 0.92 },
  { currency: 'GBP', locales: 'en-GB', rate: 0.79 },
  { currency: 'JPY', locales: 'ja-JP', rate: 151.4 },
  { currency: 'INR', locales: 'en-IN', rate: 83.2 },
  { currency: 'CHF', locales: 'de-CH', rate: 0.88 },
  { currency: 'SEK', locales: 'sv-SE', rate: 10.6 },
];
const AMOUNTS = [25, 1_250, 99.99, 48_000, 7.5, 2_400_000];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each row is the same amount in its own currency and locale. The rates are made up.' });
  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.style.fontSize = stage.preview ? '10.5px' : '18px';
  stage.root.append(panel);

  const source = document.createElement('number-flow');
  source.className = 'source';
  source.locales = 'en-US';
  source.format = { style: 'currency', currency: 'USD' };
  panel.append(source);

  const list = document.createElement('div');
  list.className = 'list';
  panel.append(list);
  const rows = (stage.preview ? TARGETS.slice(0, 4) : TARGETS).map((target) => {
    const row = document.createElement('div');
    row.className = 'row';
    const code = document.createElement('span');
    code.className = 'code';
    code.textContent = target.currency;
    const flow = document.createElement('number-flow');
    // locales decides the separators and where the symbol goes: 1.234,56 € or ₹1,23,456.00.
    flow.locales = target.locales;
    flow.format = { style: 'currency', currency: target.currency };
    row.append(code, flow);
    list.append(row);
    return { target, flow };
  });

  let amount = AMOUNTS[0]!;
  const convert = () => {
    source.update(amount);
    for (const { target, flow } of rows) flow.update(amount * target.rate);
  };
  convert();

  stage.every(2200, (i) => {
    if (!stage.preview) return;
    amount = AMOUNTS[(i + 1) % AMOUNTS.length]!;
    convert();
  });
  stage.slider('US dollars', {
    min: 0,
    max: 5000,
    step: 0.5,
    value: amount,
    onInput: (v) => ((amount = v), convert()),
  });
  for (const preset of [99.99, 48_000, 2_400_000]) {
    stage.button(`$${preset.toLocaleString('en-US')}`, { onClick: () => ((amount = preset), convert()) });
  }

  return stage.dispose;
};

export default mount;
