// High-Performance Stacked Area: three stacked series of ordered points
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { walk } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover the stack: each tooltip lists all three series.' });
  const count = stage.preview ? 3_000 : 20_000;
  const web = walk(count, 40, 3, 1, 5);
  const api = walk(count, 30, 2, 2, 5);
  const batch = walk(count, 20, 2, 3, 5);
  const data = web.map((webLoad, minute) => ({ minute, webLoad, apiLoad: api[minute]!, batchLoad: batch[minute]! }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'area', xKey: 'minute', yKey: 'webLoad', yName: 'Web', stacked: true },
        { type: 'area', xKey: 'minute', yKey: 'apiLoad', yName: 'API', stacked: true },
        { type: 'area', xKey: 'minute', yKey: 'batchLoad', yName: 'Batch', stacked: true },
      ],
      axes: { x: { type: 'number', title: { text: 'Minute' } }, y: { type: 'number', title: { text: 'Load' } } },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(2500, () => void pointer.glide([[0.05, 0.4], [0.95, 0.4]], 2200));
  }
  return stage.dispose;
}
