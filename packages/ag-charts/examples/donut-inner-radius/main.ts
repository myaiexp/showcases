// Donut Inner Radius: innerRadiusRatio sets the size of the hole
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { asset: 'Stocks', amount: 60000 },
  { asset: 'Bonds', amount: 40000 },
  { asset: 'Cash', amount: 7000 },
  { asset: 'Property', amount: 25000 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (ratio: number) => ({
    title: { text: `innerRadiusRatio: ${ratio}` },
    data,
    legend: { enabled: false },
    series: [{ type: 'donut' as const, calloutLabelKey: 'asset', angleKey: 'amount', innerRadiusRatio: ratio }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(0.5) }));
  const apply = (v: number) => void chart.update({ ...stage.options, ...options(v) });
  stage.slider('innerRadiusRatio', { min: 0.1, max: 0.9, step: 0.05, value: 0.5, onInput: apply });
  if (stage.preview) stage.every(150, (i) => apply(Math.round((0.5 + 0.35 * Math.sin(i / 8)) * 100) / 100));
  return stage.dispose;
}
