// Unit vs Continuous Time: the same dates on a unit-time and a time axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Left: every month is a band. Right: position follows the actual date.' });
  const [left, right] = stage.split(2);

  // Sales in January, February, March, June and July: April and May are missing.
  const data = [
    { month: new Date(2025, 0, 1), sales: 42 },
    { month: new Date(2025, 1, 1), sales: 58 },
    { month: new Date(2025, 2, 1), sales: 51 },
    { month: new Date(2025, 5, 1), sales: 73 },
    { month: new Date(2025, 6, 1), sales: 66 },
  ];
  const series = [{ type: 'bar' as const, xKey: 'month', yKey: 'sales', yName: 'Sales' }];

  stage.own(
    AgCharts.create({
      ...stage.options,
      container: left!,
      title: { text: "type: 'unit-time'" },
      data,
      series,
      axes: { x: { type: 'unit-time', unit: 'month' }, y: { type: 'number' } },
    }),
  );
  stage.own(
    AgCharts.create({
      ...stage.options,
      container: right!,
      title: { text: "type: 'time'" },
      data,
      series,
      axes: { x: { type: 'time', label: { format: '%b' } }, y: { type: 'number' } },
    }),
  );
  return stage.dispose;
}
