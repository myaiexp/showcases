// Chart Click Events: click and doubleClick on empty chart area
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 8 }, (_, i) => ({ day: `D${i + 1}`, sessions: [34, 52, 41, 66, 58, 79, 63, 88][i]! }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click or double-click an empty part of the chart.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [{ type: 'bar', xKey: 'day', yKey: 'sessions', yName: 'Sessions' }],
      listeners: {
        click: ({ coordinates }) => {
          const [x, y] = Object.values(coordinates ?? {});
          note(`click: x = ${String(x?.value)}, y = ${typeof y?.value === 'number' ? y.value.toFixed(1) : '?'}`);
        },
        doubleClick: () => note('doubleClick'),
      },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    // Clicks land above the bars, in the empty part of the plot.
    stage.every(1400, (i) => g.click(((i % 8) + 0.5) / 8, 0.1));
  }
  return stage.dispose;
}
