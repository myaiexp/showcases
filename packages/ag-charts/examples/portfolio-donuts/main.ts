// Portfolio Donuts: last year's allocation around this year's, with a total in the middle
import { AgCharts, type AgPolarChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const ASSETS = ['Stocks', 'Bonds', 'Real estate', 'Commodities', 'Cash'];

/** A portfolio: an amount (in $k) per asset, drifting with each rebalance. */
function portfolio(seed: number) {
  const rand = seeded(seed);
  return ASSETS.map((asset, i) => ({ asset, amount: Math.round([420, 260, 150, 90, 80][i]! * (0.7 + rand() * 0.6)) }));
}

const money = (k: number) => `$${(k / 1000).toFixed(2)}M`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 480, hint: 'Rebalance to draw a new current year. Legend items toggle both rings.' });

  const previous = portfolio(1);
  let current = portfolio(2);

  const options = (): AgPolarChartOptions => {
    const total = current.reduce((sum, d) => sum + d.amount, 0);
    return {
      title: { text: 'Portfolio allocation' },
      series: [
        {
          // Outer ring: a thin band from 0.9 to 1 of the radius.
          type: 'donut',
          data: previous,
          angleKey: 'amount',
          calloutLabelKey: 'asset',
          legendItemKey: 'asset',
          outerRadiusRatio: 1,
          innerRadiusRatio: 0.9,
          title: { text: 'Previous year' },
          fillOpacity: 0.6,
        },
        {
          // Inner ring: a thick band, with the total written inside it.
          type: 'donut',
          data: current,
          angleKey: 'amount',
          sectorLabelKey: 'amount',
          sectorLabel: { formatter: ({ value }) => money(value) },
          legendItemKey: 'asset',
          showInLegend: false,
          outerRadiusRatio: 0.75,
          innerRadiusRatio: 0.42,
          title: { text: 'Current year' },
          innerLabels: [
            { text: 'Total', fontSize: 14, color: '#9aa4b8' },
            { text: money(total), fontSize: 26, fontWeight: 'bold', spacing: 4 },
          ],
          innerCircle: { fill: '#0f1724' },
        },
      ],
      legend: { position: 'right' },
    };
  };

  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  let seed = 2;
  const rebalance = () => {
    current = portfolio(++seed);
    void chart.update({ ...stage.options, ...options() });
  };
  stage.button('Rebalance', { onClick: rebalance });
  if (stage.preview) stage.every(1600, rebalance);

  return stage.dispose;
}
