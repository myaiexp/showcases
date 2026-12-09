// Stack Groups: stackGroup builds two independent stacks per category
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', iphone: 48, mac: 22, ipad: 16, wearables: 14, services: 20 },
  { quarter: 'Q2', iphone: 52, mac: 24, ipad: 14, wearables: 12, services: 23 },
  { quarter: 'Q3', iphone: 44, mac: 26, ipad: 18, wearables: 15, services: 25 },
  { quarter: 'Q4', iphone: 66, mac: 28, ipad: 20, wearables: 19, services: 28 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a segment: Devices and Other are separate stacks.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'bar', xKey: 'quarter', yKey: 'iphone', yName: 'iPhone', stackGroup: 'Devices' },
        { type: 'bar', xKey: 'quarter', yKey: 'mac', yName: 'Mac', stackGroup: 'Devices' },
        { type: 'bar', xKey: 'quarter', yKey: 'ipad', yName: 'iPad', stackGroup: 'Devices' },
        { type: 'bar', xKey: 'quarter', yKey: 'wearables', yName: 'Wearables', stackGroup: 'Other' },
        { type: 'bar', xKey: 'quarter', yKey: 'services', yName: 'Services', stackGroup: 'Other' },
      ],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.3 + (i % 8 < 4 ? 0 : 0.4)) / 4, 0.7));
  }
  return stage.dispose;
}
