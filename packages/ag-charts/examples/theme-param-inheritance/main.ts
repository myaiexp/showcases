// Parameter Inheritance: one foregroundColor drives text, axes and subtle text
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', orders: 120 },
  { month: 'Feb', orders: 150 },
  { month: 'Mar', orders: 138 },
  { month: 'Apr', orders: 190 },
  { month: 'May', orders: 176 },
];
const COLOURS = ['#e8eefc', '#ffd479', '#8ce99a', '#ff8fb1'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (foregroundColor: string) => ({
    title: { text: 'Orders' },
    subtitle: { text: `foregroundColor: ${foregroundColor}` },
    data,
    legend: { enabled: false },
    theme: { baseTheme: 'ag-default-dark' as const, params: { foregroundColor } },
    series: [{ type: 'bar' as const, xKey: 'month', yKey: 'orders', yName: 'Orders' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(COLOURS[0]!) }));
  const apply = (c: string) => void chart.update({ ...stage.options, ...options(c) });
  stage.select('foregroundColor', { options: COLOURS.map((c) => ({ value: c, label: c })), value: COLOURS[0]!, onChange: apply });
  if (stage.preview) stage.every(1500, (i) => apply(COLOURS[(i + 1) % COLOURS.length]!));
  return stage.dispose;
}
