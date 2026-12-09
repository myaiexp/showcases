// Axis Label Alignment: textAlign and verticalAlign for axis labels
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type H = 'left' | 'center' | 'right';
type V = 'top' | 'middle' | 'bottom';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (textAlign: H, verticalAlign: V): AgChartOptions => ({
    data: [
      { item: 'Tea', stock: 100 },
      { item: 'Green tea with jasmine blossoms', stock: 1250 },
      { item: 'Coffee beans', stock: 7800 },
      { item: 'Cacao nibs and sugar', stock: 15200 },
    ],
    series: [{ type: 'bar', xKey: 'item', yKey: 'stock', yName: 'Stock' }],
    axes: {
      // Both axes take both options: textAlign works across the axis thickness (y) or band (x),
      // verticalAlign works within the thickness (x) or around the tick (y).
      x: { type: 'category', label: { textAlign, verticalAlign, wrapping: 'on-space', autoRotate: false } },
      y: { type: 'number', label: { textAlign, verticalAlign } },
    },
  });
  let h: H = 'left';
  let v: V = 'top';
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(h, v) }));
  const apply = () => {
    if (!stage.preview) stage.say(`label: { textAlign: '${h}', verticalAlign: '${v}' }`);
    void chart.update({ ...stage.options, ...build(h, v) });
  };
  apply();
  stage.select<H>('textAlign', {
    options: (['left', 'center', 'right'] as H[]).map((value) => ({ value, label: value })),
    value: h,
    onChange: (x) => {
      h = x;
      apply();
    },
  });
  stage.select<V>('verticalAlign', {
    options: (['top', 'middle', 'bottom'] as V[]).map((value) => ({ value, label: value })),
    value: v,
    onChange: (x) => {
      v = x;
      apply();
    },
  });
  if (stage.preview) {
    const hs: H[] = ['left', 'center', 'right'];
    const vs: V[] = ['top', 'middle', 'bottom'];
    stage.every(1400, (i) => {
      h = hs[(i + 1) % 3]!;
      v = vs[(i + 1) % 3]!;
      apply();
    });
  }
  return stage.dispose;
}
