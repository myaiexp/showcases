// Large Dataset Line: one line series over a hundred thousand points
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { walk } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover anywhere along the line: the tooltip stays responsive.' });
  const count = stage.preview ? 20_000 : 100_000;
  const values = walk(count, 100, 1.5, 4, 0);
  const data = values.map((reading, sample) => ({ sample, reading }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: `${count.toLocaleString('en-US')} sensor readings` },
      data,
      series: [{ type: 'line', xKey: 'sample', yKey: 'reading', yName: 'Reading', marker: { enabled: false } }],
      axes: { x: { type: 'number', title: { text: 'Sample' } }, y: { type: 'number' } },
      legend: { enabled: false },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(2500, () => void pointer.glide([[0.05, 0.5], [0.95, 0.5]], 2200));
  }
  return stage.dispose;
}
