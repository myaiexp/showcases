// Preventing the Default Action: preventDefault on legendItemClick
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', web: 310, store: 190 },
  { quarter: 'Q2', web: 360, store: 175 },
  { quarter: 'Q3', web: 420, store: 168 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click a legend item three times: only the third click toggles it.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  let clicks = 0;
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'bar', xKey: 'quarter', yKey: 'web', yName: 'Web' },
        { type: 'bar', xKey: 'quarter', yKey: 'store', yName: 'Store' },
      ],
      legend: {
        listeners: {
          legendItemClick: (event) => {
            clicks = (clicks + 1) % 3;
            if (clicks !== 0) {
              event.preventDefault();
              note(`click ${clicks} of 3: toggle prevented`);
            } else note('third click: toggle allowed');
          },
        },
      },
      listeners: { seriesVisibilityChange: ({ visible }) => note(`series visible: ${visible}`) },
    }),
  );
  if (stage.preview) {
    stage.every(1300, () => {
      const items = stage.root.querySelectorAll<HTMLElement>('.ag-charts-proxy-legend-toolbar button');
      items[0]?.click();
    });
  }
  return stage.dispose;
}
