// Tooltip Anchor Point: anchor the tooltip to the node, the pointer or the chart
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { city: 'Oslo', rain: 74 },
  { city: 'Bergen', rain: 228 },
  { city: 'Tromso', rain: 98 },
  { city: 'Stavanger', rain: 148 },
  { city: 'Trondheim', rain: 87 },
];
const ANCHORS = ['node', 'pointer', 'chart'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover the same bar in each chart: the tooltip sits on the bar, the pointer or the chart edge.' });
  const panes = ctx.preview ? [stage.root] : stage.split(3);
  const charts = panes.map((container, i) =>
    stage.own(
      AgCharts.create({
        ...stage.options,
        container,
        title: { text: `anchorTo: ${ANCHORS[i]}` },
        data,
        legend: { enabled: false },
        series: [{ type: 'bar', xKey: 'city', yKey: 'rain', yName: 'Rain (mm)' }],
        tooltip: { position: { anchorTo: ANCHORS[i] ?? 'node' } },
      }),
    ),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1200, (i) => g.move(((i % 5) + 0.5) / 5, 0.8));
    stage.every(3600, (i) => {
      const anchorTo = ANCHORS[(i + 1) % 3] ?? 'node';
      void charts[0]?.updateDelta({ title: { text: `anchorTo: ${anchorTo}` }, tooltip: { position: { anchorTo } } });
    });
  }
  return stage.dispose;
}
