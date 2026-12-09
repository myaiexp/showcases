// Keyboard Navigation: tab into the chart and move between bars and captions
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', tickets: 34, resolved: 28 },
  { month: 'Feb', tickets: 41, resolved: 39 },
  { month: 'Mar', tickets: 38, resolved: 40 },
  { month: 'Apr', tickets: 52, resolved: 44 },
  { month: 'May', tickets: 47, resolved: 49 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Press Tab to enter the chart, arrows to move, Enter or Space on a bar to log a click, Esc to hide the tooltip.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      // Captions are only focusable when they have a click listener.
      title: { text: 'Support tickets', listeners: { click: () => stage.log('title activated') } },
      data,
      series: [
        {
          type: 'bar',
          xKey: 'month',
          yKey: 'tickets',
          yName: 'Opened',
          listeners: { seriesNodeClick: ({ datum }) => stage.log(`bar ${datum.month}: ${datum.tickets} opened`) },
        },
        { type: 'bar', xKey: 'month', yKey: 'resolved', yName: 'Resolved' },
      ],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(900, (i) => g.move(((i % 5) + 0.35) / 5, 0.7));
  }
  return stage.dispose;
}
