// Highlight State in a Styler: labels react to highlightState
import { AgCharts, type AgBarSeriesOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { year: '2022', cash: 120, debt: 90, equity: 210 },
  { year: '2023', cash: 150, debt: 85, equity: 240 },
  { year: '2024', cash: 140, debt: 110, equity: 275 },
  { year: '2025', cash: 190, debt: 100, equity: 320 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Labels appear only for the hovered series.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: ['cash', 'debt', 'equity'].map((yKey): AgBarSeriesOptions => ({
        type: 'bar',
        xKey: 'year',
        yKey,
        yName: yKey,
        label: {
          enabled: true,
          itemStyler: (params) => {
            switch (params.highlightState) {
              case 'highlighted-series':
                return { fontSize: 11 };
              case 'unhighlighted-item':
                return { color: 'lightgray' };
              case 'highlighted-item':
                return { fontWeight: 'bold' };
              default:
                return { color: 'transparent' };
            }
          },
        },
      })),
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.3) / 4, 0.6));
  }
  return stage.dispose;
}
