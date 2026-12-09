// Number Format Strings: static format strings on the y formatter
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const FORMATS = [
  { label: 'Currency, padded', format: '$#{0>6.2f}' },
  { label: 'SI prefix', format: '#{.2s}' },
  { label: 'Thousands separator', format: '#{,.0f}' },
  { label: 'Percent', format: '#{.0%}' },
  { label: 'Sign and two decimals', format: '#{+.2f}' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The same values, formatted by different strings.' });
  const build = (format: string): AgChartOptions => ({
    data: [
      { item: 'A', amount: 0.42 },
      { item: 'B', amount: 12.5 },
      { item: 'C', amount: 1830.25 },
      { item: 'D', amount: 24500 },
    ],
    series: [{ type: 'bar', xKey: 'item', yKey: 'amount', yName: 'Amount', label: { enabled: true } }],
    axes: { y: { type: 'log' } },
    formatter: { y: format },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(FORMATS[0]!.format) }));
  const set = (i: number) => {
    if (!stage.preview) stage.say(`formatter: { y: '${FORMATS[i]!.format}' }`);
    void chart.update({ ...stage.options, ...build(FORMATS[i]!.format) });
  };
  set(0);
  stage.select<number>('Format', { options: FORMATS.map((f, value) => ({ value, label: `${f.label}: ${f.format}` })), value: 0, onChange: set });
  if (stage.preview) stage.every(1400, (i) => set((i + 1) % FORMATS.length));
  return stage.dispose;
}
