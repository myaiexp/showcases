// High-Performance Scatter: tens of thousands of points, scatter or bubble
import { AgCharts, type AgCartesianSeriesOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { normal, seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

type Kind = 'scatter' | 'bubble';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a point. Switch to bubble to size each point from its mass.' });
  const count = stage.preview ? 4_000 : 30_000;
  const rand = seeded(9);
  const centres = [[30, 40], [70, 60], [50, 25], [20, 75]];
  const data = Array.from({ length: count }, (_, i) => {
    const [cx, cy] = centres[i % centres.length]!;
    return { height: normal(rand, cx!, 9), weight: normal(rand, cy!, 9), mass: Math.round(rand() * 50) };
  });

  const series = (kind: Kind): AgCartesianSeriesOptions =>
    kind === 'scatter'
      ? { type: 'scatter', xKey: 'height', yKey: 'weight', size: 3, fillOpacity: 0.6, strokeWidth: 0 }
      : { type: 'bubble', xKey: 'height', yKey: 'weight', sizeKey: 'mass', sizeName: 'Mass', minSize: 2, maxSize: 14, fillOpacity: 0.4, strokeWidth: 0 };

  let kind: Kind = 'scatter';
  const chart = stage.own(
    AgCharts.create({ ...stage.options, data, series: [series(kind)], legend: { enabled: false } }),
  );
  stage.select<Kind>('Series', {
    options: [
      { value: 'scatter', label: 'Scatter' },
      { value: 'bubble', label: 'Bubble' },
    ],
    value: kind,
    onChange: (k) => {
      kind = k;
      void chart.update({ ...stage.options, data, series: [series(kind)], legend: { enabled: false } });
    },
  });

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(0.2 + 0.15 * (i % 5), 0.3 + 0.1 * ((i * 3) % 5)));
  }
  return stage.dispose;
}
