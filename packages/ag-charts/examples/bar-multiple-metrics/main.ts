// Multiple Metrics Over a Target: grouped bars in front of one ungrouped target
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Europe and Asia share each target bar.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { year: '2021', target: 100, europe: 82, asia: 96 },
        { year: '2022', target: 110, europe: 101, asia: 108 },
        { year: '2023', target: 120, europe: 118, asia: 131 },
        { year: '2024', target: 130, europe: 127, asia: 149 },
      ],
      series: [
        // The target spans the full category width.
        { type: 'bar', xKey: 'year', yKey: 'target', yName: 'Target', grouped: false, fillOpacity: 0.25 },
        // These two are grouped by default: widthRatio is relative to their share of the group.
        { type: 'bar', xKey: 'year', yKey: 'europe', yName: 'Europe', widthRatio: 0.7 },
        { type: 'bar', xKey: 'year', yKey: 'asia', yName: 'Asia', widthRatio: 0.7 },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 4) + 0.5) / 4, 0.7));
  }
  return stage.dispose;
}
