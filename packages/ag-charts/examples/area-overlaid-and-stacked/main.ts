// Overlaid and Stacked Areas: overlaid by default, stacked with stacked true
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 10 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'][i]!,
  subscriptions: 40 + i * 6,
  services: 28 + Math.round(8 * Math.sin(i / 2)) + i * 2,
  products: 20 + (i % 4) * 5 + i,
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (stacked: boolean) => ({
    title: { text: stacked ? 'stacked: true' : 'overlaid' },
    data,
    series: ['subscriptions', 'services', 'products'].map((yKey) => ({ type: 'area' as const, xKey: 'month', yKey, yName: yKey, stacked })),
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  stage.toggle('stacked', { checked: true, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) stage.every(2200, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 1) }));
  return stage.dispose;
}
