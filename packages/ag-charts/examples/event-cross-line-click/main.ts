// Cross Line Click Events: crossLineClick on lines, axes and the chart
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 10 }, (_, i) => ({ day: `D${i + 1}`, cases: Math.round(40 + 30 * Math.sin(i / 1.8) + i * 4) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click the dashed line or the shaded range.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [{ type: 'line', xKey: 'day', yKey: 'cases', yName: 'Cases' }],
      axes: {
        x: {
          type: 'category',
          position: 'bottom',
          crossLines: [
            {
              type: 'range',
              id: 'lockdown',
              range: ['D3', 'D5'],
              fill: '#ff6b6b',
              fillOpacity: 0.25,
              label: { text: 'Lockdown' },
              listeners: { click: () => note('[range] lockdown clicked') },
            },
          ],
        },
        y: {
          type: 'number',
          position: 'left',
          crossLines: [
            {
              type: 'line',
              id: 'capacity',
              value: 70,
              stroke: '#ffd479',
              lineDash: [6, 4],
              strokeWidth: 3,
              label: { text: 'ICU capacity' },
            },
          ],
          listeners: { crossLineClick: ({ crossLineId }) => note(`[y axis] cross line ${crossLineId}`) },
        },
      },
      listeners: { crossLineClick: ({ crossLineType, crossLineId }) => note(`[chart] ${crossLineType} ${crossLineId}`) },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1500, (i) => (i % 2 === 0 ? g.click(0.35, 0.9) : g.click(0.85, 0.43)));
  }
  return stage.dispose;
}
