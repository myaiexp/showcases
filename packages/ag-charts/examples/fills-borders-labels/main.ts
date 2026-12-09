// Label Boxes: fill, border, cornerRadius and padding on labels
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { name: 'Alpha', score: 62 },
  { name: 'Beta', score: 81 },
  { name: 'Delta', score: 47 },
  { name: 'Epsilon', score: 73 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      axes: {
        x: {
          type: 'category',
          position: 'bottom',
          label: { fill: '#33507a', cornerRadius: 10, padding: { top: 2, right: 8, bottom: 2, left: 8 }, color: '#fff' },
        },
        y: { type: 'number', position: 'left' },
      },
      series: [
        {
          type: 'bar',
          xKey: 'name',
          yKey: 'score',
          yName: 'Score',
          label: {
            enabled: true,
            color: '#333',
            fill: '#badaff',
            fillOpacity: 0.85,
            border: { enabled: true, stroke: '#2c79d5', strokeWidth: 1 },
            cornerRadius: 6,
            padding: { top: 2, right: 6, bottom: 2, left: 6 },
          },
        },
      ],
    }),
  );
  return stage.dispose;
}
