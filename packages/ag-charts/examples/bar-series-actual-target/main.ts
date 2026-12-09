// Actual vs Target Overlay: overlay a narrow actual bar on a wide target bar
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { region: 'North', target: 80, actual: 92 },
  { region: 'South', target: 70, actual: 58 },
  { region: 'East', target: 90, actual: 84 },
  { region: 'West', target: 65, actual: 71 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        // First in the array, so it is drawn behind the actual bars.
        { type: 'bar', xKey: 'region', yKey: 'target', yName: 'Target', grouped: false, fillOpacity: 0.3, highlight: { enabled: false } },
        { type: 'bar', xKey: 'region', yKey: 'actual', yName: 'Actual', grouped: false, widthRatio: 0.5 },
      ],
    }),
  );
  return stage.dispose;
}
