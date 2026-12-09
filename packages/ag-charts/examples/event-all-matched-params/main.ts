// allMatchedParams: one click that hits a cross line and a node
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 8 }, (_, i) => ({ day: `D${i + 1}`, temp: [12, 18, 22, 28, 30, 26, 20, 15][i]! }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click the marker at 30, where the line crosses the threshold.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [
        {
          type: 'line',
          xKey: 'day',
          yKey: 'temp',
          yName: 'Temperature',
          marker: { size: 14 },
          listeners: {
            seriesNodeClick: ({ allMatchedParams }) => note(`matched: ${allMatchedParams?.map((p) => p.type).join(', ')}`),
          },
        },
      ],
      axes: {
        x: { type: 'category', position: 'bottom' },
        y: {
          type: 'number',
          position: 'left',
          crossLines: [{ type: 'line', id: 'limit', value: 30, stroke: '#ff6b6b', strokeWidth: 4, lineDash: [6, 4], label: { text: 'Limit 30' } }],
        },
      },
      listeners: { crossLineClick: ({ allMatchedParams }) => note(`matched: ${allMatchedParams?.map((p) => p.type).join(', ')}`) },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1500, (i) => g.click(0.4, 0.05 + (i % 2) * 0.2));
  }
  return stage.dispose;
}
