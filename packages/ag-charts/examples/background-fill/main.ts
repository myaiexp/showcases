// Chart Background Fill: background.fill paints the whole chart
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', visitors: 340 },
  { month: 'Feb', visitors: 410 },
  { month: 'Mar', visitors: 385 },
  { month: 'Apr', visitors: 470 },
  { month: 'May', visitors: 520 },
];
const FILLS = ['rgb(63, 127, 255)', '#7a3cff', 'hsl(145, 63%, 32%)', 'crimson'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (fill: string) => ({
    data,
    background: { fill },
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'month', yKey: 'visitors', yName: 'Visitors', fill: 'white', fillOpacity: 0.85 }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(FILLS[0]!) }));
  stage.select('Background', {
    options: FILLS.map((f) => ({ value: f, label: f })),
    value: FILLS[0]!,
    onChange: (fill) => void chart.update({ ...stage.options, ...options(fill) }),
  });
  if (stage.preview) stage.every(1500, (i) => void chart.update({ ...stage.options, ...options(FILLS[(i + 1) % FILLS.length]!) }));
  return stage.dispose;
}
