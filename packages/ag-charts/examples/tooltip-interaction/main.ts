// Interactive Tooltip: keep the tooltip open so its text and links can be used
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { team: 'Alpha', open: 14 },
  { team: 'Beta', open: 9 },
  { team: 'Gamma', open: 21 },
  { team: 'Delta', open: 6 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar, then move onto the tooltip and select its text.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [
        {
          type: 'bar',
          xKey: 'team',
          yKey: 'open',
          tooltip: {
            interaction: { enabled: true },
            renderer: ({ datum }) =>
              `<div style="padding:8px 12px;font:14px sans-serif">${datum.team}: ${datum.open} open tickets<br>` +
              `<a href="https://example.com/tickets" target="_blank" style="color:#7fb7ff">Open the queue</a></div>`,
          },
        },
      ],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1200, (i) => g.move(((i % 4) + 0.5) / 4, 0.8));
  }
  return stage.dispose;
}
