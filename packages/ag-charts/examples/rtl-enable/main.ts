// Right-to-Left Layout: enableRtl mirrors the legend, series order and text
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'يناير', sales: 32, profit: 11 },
  { month: 'فبراير', sales: 41, profit: 15 },
  { month: 'مارس', sales: 38, profit: 9 },
  { month: 'أبريل', sales: 52, profit: 19 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar and compare the tooltip layout in both directions.' });
  const options = (enableRtl: boolean) => ({
    data,
    enableRtl,
    title: { text: 'المبيعات الشهرية' },
    subtitle: { text: enableRtl ? 'enableRtl: true' : 'enableRtl: false' },
    series: [
      { type: 'bar' as const, xKey: 'month', yKey: 'sales', yName: 'المبيعات' },
      { type: 'bar' as const, xKey: 'month', yKey: 'profit', yName: 'الأرباح' },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  stage.toggle('enableRtl', { checked: true, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.3) / 4, 0.8));
    stage.every(4000, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 1) }));
  }
  return stage.dispose;
}
