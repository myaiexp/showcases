// Bring Highlighted Series to Front: bringToFront keeps the draw order or not
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 10 }, (_, i) => ({
  week: `W${i + 1}`,
  desktop: Math.round(40 + 18 * Math.sin(i / 1.7) + i * 2),
  mobile: Math.round(32 + 14 * Math.cos(i / 2.1) + i * 3),
  tablet: Math.round(20 + 8 * Math.sin(i / 1.2 + 1) + i),
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover an area, with bringToFront on and off.' });
  const options = (bringToFront: boolean) => ({
    title: { text: `bringToFront: ${bringToFront}` },
    data,
    // bringToFront is a series-level highlight option.
    series: ['desktop', 'mobile', 'tablet'].map((yKey) => ({
      type: 'area' as const,
      xKey: 'week',
      yKey,
      yName: yKey,
      highlight: { bringToFront },
    })),
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  stage.toggle('bringToFront', { checked: true, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1100, (i) => g.move(0.5, [0.85, 0.6, 0.35][i % 3]!));
    stage.every(3300, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 1) }));
  }
  return stage.dispose;
}
