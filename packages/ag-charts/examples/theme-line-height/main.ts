// Line Height Parameters: lineHeight and axisLabelLineHeight ratios
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1\n2025', sales: 42 },
  { quarter: 'Q2\n2025', sales: 51 },
  { quarter: 'Q3\n2025', sales: 47 },
  { quarter: 'Q4\n2025', sales: 63 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (axisLabelLineHeight: number) => ({
    title: { text: `axisLabelLineHeight: ${axisLabelLineHeight}` },
    data,
    legend: { enabled: false },
    theme: { baseTheme: 'ag-default-dark' as const, params: { lineHeight: 1.2, axisLabelLineHeight } },
    series: [{ type: 'bar' as const, xKey: 'quarter', yKey: 'sales', yName: 'Sales' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(1.2) }));
  const apply = (v: number) => void chart.update({ ...stage.options, ...options(v) });
  stage.slider('axisLabelLineHeight', { min: 1, max: 3, step: 0.1, value: 1.2, onInput: apply });
  if (stage.preview) stage.every(1200, (i) => apply([1, 1.5, 2, 2.6][i % 4]!));
  return stage.dispose;
}
