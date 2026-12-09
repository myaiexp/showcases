// Customised Line Series: stroke, lineDash, markers and labels on lines
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', petrol: 120, diesel: 84, hybrid: 12 },
  { quarter: 'Q2', petrol: 112, diesel: 80, hybrid: 22 },
  { quarter: 'Q3', petrol: 98, diesel: 76, hybrid: 35 },
  { quarter: 'Q4', petrol: 90, diesel: 70, hybrid: 51 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        {
          type: 'line',
          xKey: 'quarter',
          yKey: 'petrol',
          yName: 'Petrol',
          strokeWidth: 4,
          stroke: '#ff8a5b',
          marker: { shape: 'diamond', size: 12, fill: 'orange', stroke: 'black', strokeWidth: 3 },
        },
        { type: 'line', xKey: 'quarter', yKey: 'diesel', yName: 'Diesel', lineDash: [8, 5], marker: { size: 8 } },
        { type: 'line', xKey: 'quarter', yKey: 'hybrid', yName: 'Hybrid', label: { enabled: true, fontWeight: 'bold' } },
      ],
    }),
  );
  return stage.dispose;
}
