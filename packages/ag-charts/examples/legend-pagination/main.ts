// Legend Pagination: items that do not fit are split into pages
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const COUNTRIES = ['Norway', 'Peru', 'Japan', 'Egypt', 'Chile', 'Kenya', 'Spain', 'India', 'Italy', 'Ghana', 'Nepal', 'Qatar'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Use the arrows under the legend to change page.' });
  const rand = seeded(44);
  const data = ['Q1', 'Q2', 'Q3', 'Q4'].map((quarter) => ({
    quarter,
    ...Object.fromEntries(COUNTRIES.map((c) => [c, Math.round(10 + rand() * 40)])),
  }));

  const build = (maxWidth: number): AgChartOptions => ({
    data,
    series: COUNTRIES.map((country) => ({ type: 'line' as const, xKey: 'quarter', yKey: country, yName: country })),
    // Items that do not fit in maxWidth x maxHeight are paginated.
    legend: { position: 'bottom', maxWidth, maxHeight: 60, pagination: { label: { color: '#9ab' } } },
  });
  let maxWidth = 260;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(maxWidth) }));
  const apply = () => {
    if (!stage.preview) stage.say(`legend.maxWidth: ${maxWidth}, maxHeight: 60`);
    void chart.update({ ...stage.options, ...build(maxWidth) });
  };
  apply();
  stage.slider('maxWidth', { min: 120, max: 700, step: 20, value: maxWidth, onInput: (v) => ((maxWidth = v), apply()) });
  if (stage.preview) stage.every(1600, (i) => ((maxWidth = [260, 140, 420][i % 3]!), apply()));
  return stage.dispose;
}
