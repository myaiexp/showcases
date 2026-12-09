// Time Format Strings: strftime-style strings on the x formatter
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const FORMATS = ['%b %Y', '%d/%m/%y', '%A %e %B', '%Y-%m-%d', '%b %d, %I:%M %p'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The axis labels and the tooltip use the same string.' });
  const build = (format: string): AgChartOptions => ({
    data: [3, 10, 17, 24, 31, 38].map((d, i) => ({ date: new Date(2025, 0, d, 9 + i, 30), sessions: 40 + ((i * 29) % 50) })),
    series: [{ type: 'line', xKey: 'date', yKey: 'sessions', yName: 'Sessions' }],
    axes: { x: { type: 'time' } },
    formatter: { x: format },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(FORMATS[0]!) }));
  const set = (i: number) => {
    if (!stage.preview) stage.say(`formatter: { x: '${FORMATS[i]}' }`);
    void chart.update({ ...stage.options, ...build(FORMATS[i]!) });
  };
  set(0);
  stage.select<number>('Format', { options: FORMATS.map((f, value) => ({ value, label: f })), value: 0, onChange: set });
  if (stage.preview) stage.every(1400, (i) => set((i + 1) % FORMATS.length));
  return stage.dispose;
}
