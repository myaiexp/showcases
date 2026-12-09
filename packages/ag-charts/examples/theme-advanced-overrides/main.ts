// Advanced Theme Across Series Types: one theme restyles bar, line and pie
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const THEME = {
  baseTheme: 'ag-default-dark' as const,
  palette: {
    fills: ['#006f9b', '#ff7faa', '#00994d', '#ff8833', '#00a0dd'],
    strokes: ['#003f58', '#934962', '#004a25', '#914d1d', '#006288'],
  },
  params: { fontSize: 13, accentColor: '#ff8833' },
  overrides: {
    common: { title: { fontSize: 20 } },
    line: { series: { marker: { shape: 'circle' as const } } },
    bar: { series: { label: { enabled: true, color: 'white' } } },
    pie: {
      padding: { top: 30, bottom: 30 },
      legend: { position: 'left' as const },
      series: { calloutLabel: { enabled: true } },
    },
  },
};
const sales = [
  { region: 'North', amount: 42 },
  { region: 'South', amount: 31 },
  { region: 'East', amount: 55 },
  { region: 'West', amount: 24 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const kinds = ['bar', 'line', 'pie'] as const;
  const build = (kind: (typeof kinds)[number]): AgChartOptions => {
    const base = { title: { text: kind }, data: sales, theme: THEME };
    if (kind === 'pie') return { ...base, series: [{ type: 'pie', angleKey: 'amount', calloutLabelKey: 'region' }] };
    if (kind === 'bar') return { ...base, series: [{ type: 'bar', xKey: 'region', yKey: 'amount', yName: 'Amount' }] };
    return { ...base, series: [{ type: 'line', xKey: 'region', yKey: 'amount', yName: 'Amount' }] };
  };
  const panes = ctx.preview ? [stage.root] : stage.split(3);
  const made = panes.map((container, i) => stage.own(AgCharts.create({ ...stage.options, ...build(kinds[i]!), container })));
  if (stage.preview) {
    stage.every(2000, (i) => void made[0]!.update({ ...stage.options, ...build(kinds[(i + 1) % 3]!), container: stage.root }));
  }
  return stage.dispose;
}
