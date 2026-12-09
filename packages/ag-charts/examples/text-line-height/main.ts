// Label Line Height: lineHeight in pixels on two-line axis labels
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1\n2025', revenue: 42 },
  { quarter: 'Q2\n2025', revenue: 51 },
  { quarter: 'Q3\n2025', revenue: 47 },
  { quarter: 'Q4\n2025', revenue: 63 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let fontSize = 14;
  let lineHeight: number | undefined = 20;
  const options = () => ({
    data,
    legend: { enabled: false },
    axes: {
      x: { type: 'category' as const, position: 'bottom' as const, label: { fontSize, lineHeight } },
      y: { type: 'number' as const, position: 'left' as const },
    },
    series: [{ type: 'bar' as const, xKey: 'quarter', yKey: 'revenue', yName: 'Revenue' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  stage.slider('fontSize', { min: 8, max: 28, step: 1, value: fontSize, onInput: (v) => ((fontSize = v), redraw()) });
  const lh = stage.slider('lineHeight', { min: 8, max: 48, step: 1, value: 20, onInput: (v) => ((lineHeight = v), redraw()) });
  stage.button('Auto line height', { onClick: () => ((lineHeight = undefined), redraw()) });
  void lh;
  if (stage.preview) stage.every(1200, (i) => {
    lineHeight = [12, 20, 34, undefined][i % 4];
    fontSize = 14;
    stage.say(`lineHeight: ${lineHeight ?? 'natural'}`);
    redraw();
  });
  return stage.dispose;
}
