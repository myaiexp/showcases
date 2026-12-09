// Multi-Style Label Formatters: a big number over a small unit
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { crop: 'Wheat', tonnes: 54 },
  { crop: 'Barley', tonnes: 38 },
  { crop: 'Oats', tonnes: 27 },
  { crop: 'Rye', tonnes: 19 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [
        {
          type: 'bar',
          xKey: 'crop',
          yKey: 'tonnes',
          yName: 'Harvest',
          label: {
            enabled: true,
            placement: 'inside-end',
            formatter: ({ value }) => [
              { text: String(value), fontSize: 18, fontWeight: 'bold', color: 'white' },
              { text: '\ntonnes', fontSize: 11, color: 'rgba(255, 255, 255, 0.8)' },
            ],
          },
        },
      ],
    }),
  );
  return stage.dispose;
}
