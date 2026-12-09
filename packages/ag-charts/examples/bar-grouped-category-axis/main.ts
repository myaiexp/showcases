// Bars on a Grouped Category Axis: hierarchical categories from array keys
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { period: ['2024', 'Q1'], revenue: 42 },
  { period: ['2024', 'Q2'], revenue: 51 },
  { period: ['2024', 'Q3'], revenue: 47 },
  { period: ['2025', 'Q1'], revenue: 55 },
  { period: ['2025', 'Q2'], revenue: 63 },
  { period: ['2025', 'Q3'], revenue: 69 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [{ type: 'bar', xKey: 'period', yKey: 'revenue', yName: 'Revenue' }],
      axes: {
        x: { type: 'grouped-category', position: 'bottom' },
        y: { type: 'number', position: 'left' },
      },
    }),
  );
  return stage.dispose;
}
