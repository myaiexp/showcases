// Series Node Click Events: seriesNodeClick on a series and on the chart
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', petrol: 120, diesel: 84 },
  { month: 'Feb', petrol: 112, diesel: 80 },
  { month: 'Mar', petrol: 98, diesel: 76 },
  { month: 'Apr', petrol: 90, diesel: 70 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click a bar or a marker; double-click too.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        {
          type: 'bar',
          xKey: 'month',
          yKey: 'petrol',
          yName: 'Petrol',
          listeners: {
            seriesNodeClick: ({ datum }) => note(`[bar click] ${datum.month}: ${datum.petrol}`),
            seriesNodeDoubleClick: ({ datum }) => note(`[bar double click] ${datum.month}`),
          },
        },
        {
          type: 'line',
          xKey: 'month',
          yKey: 'diesel',
          yName: 'Diesel',
          listeners: { seriesNodeClick: ({ datum }) => note(`[line click] ${datum.month}: ${datum.diesel}`) },
        },
      ],
      listeners: { seriesNodeClick: ({ seriesId }) => note(`[chart click] series ${seriesId}`) },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1300, (i) => g.click(((i % 4) + 0.5) / 4, i % 2 ? 0.75 : 0.45));
  }
  return stage.dispose;
}
