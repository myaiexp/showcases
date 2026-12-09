// Fixed Pixel Width Bars: width sets each bar to a pixel width
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', sales: 42 },
  { month: 'Feb', sales: 51 },
  { month: 'Mar', sales: 47 },
  { month: 'Apr', sales: 63 },
  { month: 'May', sales: 58 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (width: number) => ({
    title: { text: `width: ${width}` },
    data,
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'month', yKey: 'sales', yName: 'Sales', width }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(30) }));
  const apply = (v: number) => void chart.update({ ...stage.options, ...options(v) });
  stage.slider('width', { min: 8, max: 120, step: 2, value: 30, onInput: apply });
  if (stage.preview) stage.every(150, (i) => apply(Math.round(40 + 36 * Math.sin(i / 7))));
  return stage.dispose;
}
