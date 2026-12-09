// Axis Label Formatter: label.formatter returns the text of each label
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The tooltip inherits the number axis format.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { os: 'Windows', share: 0.71 },
        { os: 'macOS', share: 0.16 },
        { os: 'Linux', share: 0.04 },
        { os: 'ChromeOS', share: 0.02 },
      ],
      series: [{ type: 'bar', xKey: 'os', yKey: 'share', yName: 'Desktop share' }],
      axes: {
        x: {
          type: 'category',
          // Decorate one label and leave the others as they are.
          label: { formatter: ({ value }) => (value === 'Windows' ? '==Windows==' : String(value)) },
        },
        y: {
          type: 'number',
          label: { formatter: ({ value }) => `${Math.round(value * 100)}%` },
        },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 4) + 0.5) / 4, 0.6));
  }
  return stage.dispose;
}
