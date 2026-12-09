// RTL from the dir Attribute: dir="rtl" on the container turns RTL on by itself
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { city: 'القاهرة', temp: 31 },
  { city: 'الإسكندرية', temp: 27 },
  { city: 'أسوان', temp: 38 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const count = ctx.preview ? 1 : 2;
  const panes = stage.split(count);
  // The second pane is marked right-to-left; the chart is not told anything else.
  if (panes[1]) panes[1].dir = 'rtl';
  if (ctx.preview) panes[0]!.dir = 'rtl';
  panes.forEach((container, i) => {
    stage.own(
      AgCharts.create({
        ...stage.options,
        container,
        title: { text: ctx.preview || i === 1 ? 'dir="rtl"' : 'default direction' },
        data,
        series: [
          { type: 'bar', xKey: 'city', yKey: 'temp', yName: 'الحرارة' },
          { type: 'line', xKey: 'city', yKey: 'temp', yName: 'خط' },
        ],
      }),
    );
  });
  return stage.dispose;
}
