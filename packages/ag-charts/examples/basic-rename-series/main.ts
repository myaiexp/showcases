// Renaming Series: yName replaces the raw field name in legend and tooltip
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { year: '2021', iceCreamSales: 52, hotDrinkSales: 71 },
  { year: '2022', iceCreamSales: 64, hotDrinkSales: 66 },
  { year: '2023', iceCreamSales: 81, hotDrinkSales: 62 },
  { year: '2024', iceCreamSales: 95, hotDrinkSales: 60 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar to see the tooltip series name.' });

  const options = (renamed: boolean): AgChartOptions => ({
    data,
    series: [
      { type: 'bar', xKey: 'year', yKey: 'iceCreamSales', yName: renamed ? 'Ice cream' : undefined },
      { type: 'bar', xKey: 'year', yKey: 'hotDrinkSales', yName: renamed ? 'Hot drinks' : undefined },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(false) }));
  const apply = (renamed: boolean) => {
    if (!stage.preview) stage.say(renamed ? 'yName set on both series' : 'No yName: the yKey field names show');
    void chart.update({ ...stage.options, ...options(renamed) });
  };
  apply(false);
  stage.toggle('Use yName', { checked: false, onChange: apply });

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(1600, (i) => apply(i % 2 === 1));
    stage.every(700, (i) => pointer.move(((i % 4) + 0.3) / 4, 0.5));
  }
  return stage.dispose;
}
