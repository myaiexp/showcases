// Legend Fill and Border: legend.fill, border, cornerRadius and padding
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', apples: 24, pears: 18, plums: 12 },
  { quarter: 'Q2', apples: 28, pears: 20, plums: 15 },
  { quarter: 'Q3', apples: 35, pears: 22, plums: 19 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: ['apples', 'pears', 'plums'].map((yKey) => ({ type: 'bar' as const, xKey: 'quarter', yKey, yName: yKey, stacked: true })),
      legend: {
        position: 'right',
        fill: '#badaff',
        fillOpacity: 0.15,
        border: { enabled: true, stroke: '#2c79d5', strokeWidth: 1 },
        cornerRadius: 10,
        padding: 12,
      },
    }),
  );
  return stage.dispose;
}
