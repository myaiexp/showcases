// Modules Per Chart: AgCharts.create with a modules list for each chart
import {
  AgCharts,
  BarSeriesModule,
  CategoryAxisModule,
  LineSeriesModule,
  NumberAxisModule,
} from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', revenue: 12, cost: 9 },
  { quarter: 'Q2', revenue: 15, cost: 11 },
  { quarter: 'Q3', revenue: 14, cost: 12 },
  { quarter: 'Q4', revenue: 19, cost: 13 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each chart was created with only the modules it needs.' });
  const [left, right] = stage.split(2);

  // The second argument lists the modules for this one chart. They stay with the chart,
  // including across update() calls, and are not visible to other charts.
  stage.own(
    AgCharts.create(
      {
        ...stage.options,
        container: left!,
        title: { text: 'Bar chart' },
        data,
        series: [{ type: 'bar', xKey: 'quarter', yKey: 'revenue' }],
      },
      { modules: [BarSeriesModule, CategoryAxisModule, NumberAxisModule] },
    ),
  );
  stage.own(
    AgCharts.create(
      {
        ...stage.options,
        container: right!,
        title: { text: 'Line chart' },
        data,
        series: [{ type: 'line', xKey: 'quarter', yKey: 'cost' }],
      },
      { modules: [LineSeriesModule, CategoryAxisModule, NumberAxisModule] },
    ),
  );
  return stage.dispose;
}
