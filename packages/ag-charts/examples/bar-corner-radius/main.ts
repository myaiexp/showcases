// Bar Corner Radius: cornerRadius rounds the end of each stack
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', web: 24, store: 18, partner: 9 },
  { month: 'Feb', web: 28, store: 20, partner: 12 },
  { month: 'Mar', web: 35, store: 22, partner: 14 },
  { month: 'Apr', web: 31, store: 26, partner: 11 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (cornerRadius: number) => ({
    title: { text: `cornerRadius: ${cornerRadius}` },
    data,
    series: ['web', 'store', 'partner'].map((yKey) => ({ type: 'bar' as const, xKey: 'month', yKey, yName: yKey, stacked: true, cornerRadius })),
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(10) }));
  const apply = (v: number) => void chart.update({ ...stage.options, ...options(v) });
  stage.slider('cornerRadius', { min: 0, max: 30, step: 1, value: 10, onInput: apply });
  if (stage.preview) stage.every(150, (i) => apply(Math.round(14 + 14 * Math.sin(i / 6))));
  return stage.dispose;
}
