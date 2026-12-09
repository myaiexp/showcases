// Normalised Area: normalizedTo makes every stack total the same
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 10 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'][i]!,
  subscriptions: 40 + i * 9,
  services: 28 + Math.round(8 * Math.sin(i / 2)) + i,
  products: 60 - i * 3 + (i % 3) * 4,
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover to see the raw values behind each share.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: ['subscriptions', 'services', 'products'].map((yKey) => ({
        type: 'area' as const,
        xKey: 'month',
        yKey,
        yName: yKey,
        stacked: true,
        normalizedTo: 1000,
      })),
    }),
  );
  return stage.dispose;
}
