// Context Object: context on the chart, a series and an axis
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

interface Currency {
  code: string;
  rate: number;
}
const CURRENCIES: Currency[] = [
  { code: 'USD', rate: 1 },
  { code: 'EUR', rate: 0.92 },
  { code: 'JPY', rate: 151 },
];
const data = [
  { month: 'Jan', price: 120 },
  { month: 'Feb', price: 132 },
  { month: 'Mar', price: 118 },
  { month: 'Apr', price: 141 },
  { month: 'May', price: 150 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar, and change the currency: the three callbacks read their own context.' });
  const options = (currency: Currency): AgChartOptions => ({
    // Root context: used by every callback that has none of its own (the x axis here).
    context: { year: 2026 },
    title: { text: `Prices in ${currency.code}` },
    data,
    legend: { enabled: false },
    series: [
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'price',
        yName: 'Price',
        context: currency,
        itemStyler: ({ context, datum }) => ({ fill: (context as Currency).rate === 1 && datum.price > 140 ? '#ffb454' : undefined }),
        tooltip: {
          renderer: ({ context, datum }) => ({ heading: datum.month, data: [{ label: 'Price', value: `${Math.round(datum.price * (context as Currency).rate)} ${(context as Currency).code}` }] }),
        },
      },
    ],
    axes: {
      x: {
        type: 'category',
        position: 'bottom',
        label: { formatter: ({ value, context }) => `${String(value)} '${String((context as { year: number }).year).slice(2)}` },
      },
      y: {
        type: 'number',
        position: 'left',
        context: currency,
        label: { formatter: ({ value, context }) => `${Math.round(value * (context as Currency).rate)}` },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(CURRENCIES[0]!) }));
  const apply = (c: Currency) => void chart.update({ ...stage.options, ...options(c) });
  stage.select('Currency', { options: CURRENCIES.map((c) => ({ value: c, label: c.code })), value: CURRENCIES[0]!, onChange: apply });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1200, (i) => {
      apply(CURRENCIES[Math.floor(i / 3) % 3]!);
      g.move(((i % 5) + 0.5) / 5, 0.8);
    });
  }
  return stage.dispose;
}
