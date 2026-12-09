// Gradient Fill on Selected Labels: an itemStyler gradient box
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { name: 'Alpha', score: 62 },
  { name: 'Delta', score: 81 },
  { name: 'Echo', score: 47 },
  { name: 'Gamma', score: 73 },
  { name: 'Delta2', score: 55 },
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
          xKey: 'name',
          yKey: 'score',
          yName: 'Score',
          label: {
            enabled: true,
            color: '#222',
            fill: '#badaff',
            cornerRadius: 6,
            padding: 4,
            itemStyler: ({ datum }) =>
              /^[DE]/.test(datum.name)
                ? {
                    fill: {
                      type: 'gradient',
                      rotation: 90,
                      colorStops: [{ color: '#c56600', stop: 0 }, { color: '#fb9323' }],
                    },
                  }
                : undefined,
          },
        },
      ],
    }),
  );
  return stage.dispose;
}
