// Best and Worst Months: an itemStyler colours bars by how they compare with the average
import { AgCharts, type AgCartesianChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** A year of made-up daily visitors per month, in thousands. */
function visitors(seed: number) {
  const rand = seeded(seed);
  return MONTHS.map((month, i) => ({ month, visitors: Math.round(40 + 25 * Math.sin((i - 3) / 2) + rand() * 30) }));
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'New year draws fresh numbers: the styler finds the best and worst month again.' });

  const options = (seed: number): AgCartesianChartOptions => {
    const data = visitors(seed);
    const values = data.map((d) => d.visitors);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const sd = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length);
    return {
      title: { text: `Visitors per month, year ${seed}` },
      data,
      series: [
        {
          type: 'bar',
          xKey: 'month',
          yKey: 'visitors',
          yName: 'Visitors (k)',
          cornerRadius: 6,
          // Called once per bar: green for the best month, red for the worst, grey otherwise.
          itemStyler: ({ datum }) => {
            if (datum.visitors === max) return { fill: '#66bb6a', stroke: '#c8e6c9', strokeWidth: 2 };
            if (datum.visitors === min) return { fill: '#ef5350', stroke: '#ffcdd2', strokeWidth: 2 };
            return { fill: '#546e7a' };
          },
          label: {
            enabled: true,
            placement: 'outside-end',
            // Label stylers can hide labels too: only the two extremes keep theirs.
            itemStyler: ({ datum }) =>
              datum.visitors === max || datum.visitors === min ? { fontWeight: 'bold' } : { color: 'transparent' },
          },
        },
      ],
      axes: {
        y: {
          type: 'number',
          // A range cross line shades one standard deviation either side of the mean line.
          crossLines: [
            { type: 'range', range: [mean - sd, mean + sd], fill: '#90caf9', fillOpacity: 0.12, strokeWidth: 0 },
            {
              type: 'line',
              value: mean,
              stroke: '#90caf9',
              lineDash: [4, 4],
              label: { text: `mean ${mean.toFixed(0)}k`, placement: 'right', color: '#90caf9' },
            },
          ],
        },
      },
      legend: { enabled: false },
    };
  };

  let seed = 1;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(seed) }));
  const next = () => void chart.update({ ...stage.options, ...options(++seed) });
  stage.button('New year', { onClick: next });
  if (stage.preview) stage.every(1500, next);

  return stage.dispose;
}
