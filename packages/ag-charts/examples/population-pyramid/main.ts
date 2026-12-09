// Population Pyramid: two horizontal bar series stacked back to back around zero
import { AgCharts, type AgCartesianChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const AGES = ['0–9', '10–19', '20–29', '30–39', '40–49', '50–59', '60–69', '70–79', '80+'];

/**
 * A made-up population (millions per age band) that ages over the decades: births fall, so the
 * young bands shrink while the old ones grow. Men are stored as negative numbers so their bars
 * point left of the zero line.
 */
function population(year: number) {
  const age = (year - 1970) / 80; // 0 in 1970 → 1 in 2050
  return AGES.map((band, i) => {
    const young = 7.5 - i * (0.75 - age * 0.55);
    const old = i >= 6 ? age * (i - 4) * 0.9 : 0;
    const total = Math.max(0.3, young + old);
    return {
      band,
      men: -Math.round(total * (i >= 7 ? 0.42 : 0.5) * 100) / 100,
      women: Math.round(total * (i >= 7 ? 0.58 : 0.5) * 100) / 100,
    };
  });
}

const millions = (value: number) => `${Math.abs(value).toFixed(1)}M`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 480, hint: 'Drag the year: the pyramid turns into a column as the population ages.' });

  const options = (year: number): AgCartesianChartOptions => ({
    title: { text: `Population by age, ${year}` },
    data: population(year),
    series: [
      // `direction: 'horizontal'` turns the bars sideways; `stacked` puts each pair on one row.
      {
        type: 'bar',
        direction: 'horizontal',
        xKey: 'band',
        yKey: 'men',
        yName: 'Men',
        stacked: true,
        fill: '#5c9ded',
        label: { enabled: true, placement: 'inside-end', formatter: ({ value }) => millions(value) },
      },
      {
        type: 'bar',
        direction: 'horizontal',
        xKey: 'band',
        yKey: 'women',
        yName: 'Women',
        stacked: true,
        fill: '#f48fb1',
        label: { enabled: true, placement: 'inside-end', formatter: ({ value }) => millions(value) },
      },
    ],
    axes: {
      // With horizontal bars the categories sit on the y axis and the values on the x axis.
      y: { type: 'category', position: 'left', title: { text: 'Age' } },
      x: {
        type: 'number',
        position: 'bottom',
        min: -5,
        max: 5,
        label: { formatter: ({ value }) => millions(value) },
      },
    },
    // The tooltip shows the absolute number too, so men do not read as negative.
    formatter: { y: ({ value }) => (typeof value === 'number' ? millions(value) : undefined) },
    legend: { position: 'bottom' },
  });

  let year = 1970;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(year) }));
  const show = (y: number) => {
    year = y;
    void chart.update({ ...stage.options, ...options(year) });
  };
  stage.slider('Year', { min: 1970, max: 2050, step: 5, value: year, onInput: show });
  if (stage.preview) stage.every(900, (i) => show(1970 + ((i * 5) % 85)));

  return stage.dispose;
}
