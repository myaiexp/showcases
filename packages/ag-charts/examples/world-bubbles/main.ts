// Wealth and Health Bubbles: one bubble series per region on a log income axis
import { AgCharts, type AgBubbleSeriesOptions, type AgCartesianChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import { nations } from './data.ts';

const COLOURS: Record<string, string> = {
  Northland: '#5c9ded',
  Midlands: '#9ccc65',
  Sunreach: '#ffb74d',
  Archipelago: '#4dd0e1',
  Highlands: '#f06292',
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 500, hint: 'Hover a bubble for its nation. Bubble size is population.' });

  // One bubble series per region; every series shares one sizeDomain so sizes compare.
  const series = (year: number): AgBubbleSeriesOptions[] =>
    Object.entries(nations(year)).map(([region, data]) => ({
      type: 'bubble',
      title: region,
      data,
      xKey: 'income',
      xName: 'Income per person',
      yKey: 'lifespan',
      yName: 'Life expectancy',
      sizeKey: 'population',
      sizeName: 'Population (M)',
      labelKey: 'name',
      label: { enabled: true, fontSize: 10 },
      sizeDomain: [0, 120],
      minSize: 6,
      maxSize: 48,
      fill: COLOURS[region],
      fillOpacity: 0.7,
      stroke: '#0b1220',
    }));

  const options = (year: number): AgCartesianChartOptions => ({
    title: { text: `Wealth and health, ${year}` },
    subtitle: { text: 'Made-up nations: income on a log scale, size by population' },
    series: series(year),
    axes: {
      // Income spans two orders of magnitude, so the x axis is logarithmic.
      x: {
        type: 'log',
        position: 'bottom',
        title: { text: 'Income per person ($, log scale)' },
        label: { formatter: ({ value }) => (value >= 1000 ? `$${+(value / 1000).toFixed(1)}k` : `$${value}`) },
      },
      y: { type: 'number', position: 'left', min: 50, max: 90, title: { text: 'Life expectancy (years)' } },
    },
    legend: { position: 'right' },
  });

  let year = 2000;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(year) }));
  stage.slider('Year', {
    min: 2000,
    max: 2026,
    step: 1,
    value: year,
    onInput: (v) => {
      year = v;
      void chart.update({ ...stage.options, ...options(year) });
    },
  });

  if (stage.preview) {
    // The card steps through the years and hovers the busiest part of the chart.
    const pointer = ghost(stage);
    stage.every(1200, (i) => {
      year = 2000 + ((i * 2) % 28);
      void chart.update({ ...stage.options, ...options(year) }).then(() => pointer.move(0.35 + 0.3 * Math.sin(i), 0.4));
    });
  }
  return stage.dispose;
}
