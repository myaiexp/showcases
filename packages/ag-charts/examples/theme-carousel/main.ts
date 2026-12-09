// Theme Carousel: one chart redrawn in each of the ten stock themes
import { AgCharts, type AgCartesianChartOptions, type AgChartThemeName } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { walk } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const THEMES: AgChartThemeName[] = [
  'ag-default-dark',
  'ag-default',
  'ag-sheets-dark',
  'ag-sheets',
  'ag-polychroma-dark',
  'ag-polychroma',
  'ag-vivid-dark',
  'ag-vivid',
  'ag-material-dark',
  'ag-material',
];

const QUARTERS = ['Q1 25', 'Q2 25', 'Q3 25', 'Q4 25', 'Q1 26', 'Q2 26', 'Q3 26', 'Q4 26'];
const [north, south, east, west] = [1, 2, 3, 4].map((seed) => walk(QUARTERS.length, 30 + seed * 6, 8, seed, 5));
const data = QUARTERS.map((quarter, i) => ({
  quarter,
  north: north![i],
  south: south![i],
  east: east![i],
  west: west![i],
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a theme: palette, fonts, background, grid and legend all change together.' });

  // The options never change; only `theme` does. Everything else comes from the theme.
  const options: AgCartesianChartOptions = {
    title: { text: 'Sales by region' },
    data,
    series: [
      { type: 'bar', xKey: 'quarter', yKey: 'north', yName: 'North', stacked: true },
      { type: 'bar', xKey: 'quarter', yKey: 'south', yName: 'South', stacked: true },
      { type: 'bar', xKey: 'quarter', yKey: 'east', yName: 'East', stacked: true },
      { type: 'line', xKey: 'quarter', yKey: 'west', yName: 'West' },
    ],
  };

  const chart = stage.own(AgCharts.create({ ...stage.options, ...options }));
  const show = (theme: AgChartThemeName) => {
    void chart.update({ ...stage.options, ...options, theme, subtitle: { text: `theme: '${theme}'` } });
  };
  show(THEMES[0]!);
  stage.select('Theme', { options: THEMES.map((t) => ({ value: t, label: t })), value: THEMES[0], onChange: show });
  if (stage.preview) stage.every(1400, (i) => show(THEMES[(i + 1) % THEMES.length]!));

  return stage.dispose;
}
