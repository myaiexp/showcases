// Customised Area Series: custom fill, stroke, dashes, markers and labels
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 7 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][i]!,
  subscriptions: 40 + i * 6,
  services: 30 + (i % 3) * 7,
  products: 18 + i * 2,
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'area', xKey: 'month', yKey: 'subscriptions', yName: 'Subscriptions', fill: '#2d78c4', stroke: '#9ad1ff', lineDash: [6, 4], strokeWidth: 2 },
        { type: 'area', xKey: 'month', yKey: 'services', yName: 'Services', fill: '#c4772d', stroke: '#ffd09a', marker: { enabled: true, size: 9 } },
        { type: 'area', xKey: 'month', yKey: 'products', yName: 'Products', fill: '#3a9a5c', stroke: '#a6f0c0', label: { enabled: true } },
      ],
    }),
  );
  return stage.dispose;
}
