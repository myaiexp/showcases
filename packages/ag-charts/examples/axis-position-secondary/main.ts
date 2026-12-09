// Axis Position: place axes on the top, bottom, left or right edge
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Layout {
  label: string;
  x: 'top' | 'bottom';
  y: 'left' | 'right';
  secondary: 'left' | 'right';
}
const LAYOUTS: Layout[] = [
  { label: 'Default placement', x: 'bottom', y: 'left', secondary: 'right' },
  { label: 'Flipped: x on top, y right', x: 'top', y: 'right', secondary: 'left' },
  { label: 'Both y axes on the left', x: 'bottom', y: 'left', secondary: 'left' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (l: Layout): AgChartOptions => ({
    data: [
      { quarter: 'Q1', revenue: 12.4, margin: 18 },
      { quarter: 'Q2', revenue: 15.1, margin: 22 },
      { quarter: 'Q3', revenue: 14.2, margin: 19 },
      { quarter: 'Q4', revenue: 19.8, margin: 27 },
    ],
    series: [
      { type: 'bar', xKey: 'quarter', yKey: 'revenue', yName: 'Revenue ($M)' },
      { type: 'line', xKey: 'quarter', yKey: 'margin', yName: 'Profit margin (%)', yKeyAxis: 'ySecondary' },
    ],
    axes: {
      x: { type: 'category', position: l.x, title: { text: 'Quarter' } },
      y: { type: 'number', position: l.y, title: { text: 'Revenue ($M)' } },
      ySecondary: { type: 'number', position: l.secondary, title: { text: 'Margin (%)' } },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(LAYOUTS[0]!) }));
  const set = (i: number) => {
    if (!stage.preview) stage.say(`x: '${LAYOUTS[i]!.x}', y: '${LAYOUTS[i]!.y}', ySecondary: '${LAYOUTS[i]!.secondary}'`);
    void chart.update({ ...stage.options, ...build(LAYOUTS[i]!) });
  };
  set(0);
  stage.select<number>('Positions', { options: LAYOUTS.map((l, value) => ({ value, label: l.label })), value: 0, onChange: set });
  if (stage.preview) stage.every(1800, (i) => set((i + 1) % LAYOUTS.length));
  return stage.dispose;
}
