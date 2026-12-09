// Revenue Dashboard: stacked bars per product, a margin line on a second axis, a target line
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// One record per month: revenue per product line (in $k) and the month's margin (%).
const rand = seeded(7);
const data = MONTHS.map((month, i) => {
  const season = 1 + 0.35 * Math.sin((i - 2) / 1.9);
  return {
    month,
    hardware: Math.round((120 + rand() * 40) * season),
    software: Math.round((90 + i * 9 + rand() * 25) * season),
    services: Math.round((60 + rand() * 30) * season),
    margin: Math.round((24 + 8 * Math.sin(i / 2.2) + rand() * 4) * 10) / 10,
  };
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a month to compare its products and margin.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Revenue by product line' },
      subtitle: { text: 'Stacked monthly revenue, with margin on the right axis' },
      data,
      series: [
        // Three bars with `stacked: true` share one column per month.
        { type: 'bar', xKey: 'month', yKey: 'hardware', yName: 'Hardware', stacked: true },
        { type: 'bar', xKey: 'month', yKey: 'software', yName: 'Software', stacked: true },
        { type: 'bar', xKey: 'month', yKey: 'services', yName: 'Services', stacked: true, cornerRadius: 4 },
        // `yKeyAxis` puts the line on an axis of its own, configured below as `margin`.
        {
          type: 'line',
          xKey: 'month',
          yKey: 'margin',
          yName: 'Margin',
          yKeyAxis: 'margin',
          stroke: '#f5d76e',
          strokeWidth: 3,
          marker: { fill: '#f5d76e', size: 8 },
        },
      ],
      axes: {
        y: {
          type: 'number',
          position: 'left',
          title: { text: 'Revenue' },
          label: { formatter: ({ value }) => `$${value}k` },
          // A cross line marks the monthly target across the bars.
          crossLines: [
            {
              type: 'line',
              value: 400,
              stroke: '#ff6b6b',
              lineDash: [6, 4],
              label: { text: 'Target $400k', placement: 'top-right', color: '#ff6b6b' },
            },
          ],
        },
        margin: {
          type: 'number',
          position: 'right',
          title: { text: 'Margin' },
          label: { formatter: ({ value }) => `${value}%` },
        },
      },
      legend: { position: 'bottom' },
    }),
  );

  if (stage.preview) {
    // Cards take no pointer: a scripted pointer walks across the months.
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 12) + 0.5) / 12, 0.6));
  }
  return stage.dispose;
}
