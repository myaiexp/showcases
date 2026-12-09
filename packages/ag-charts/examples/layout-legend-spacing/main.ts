// Legend Position and Spacing: legend.position and legend.spacing
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', alpha: 24, beta: 18 },
  { quarter: 'Q2', alpha: 28, beta: 20 },
  { quarter: 'Q3', alpha: 35, beta: 22 },
  { quarter: 'Q4', alpha: 31, beta: 26 },
];
const SIDES = ['top', 'right', 'bottom', 'left'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let position: (typeof SIDES)[number] = 'right';
  let spacing = 20;
  const options = () => ({
    data,
    background: { fill: '#243557' },
    legend: { position, spacing },
    series: [
      { type: 'bar' as const, xKey: 'quarter', yKey: 'alpha', yName: 'Alpha' },
      { type: 'bar' as const, xKey: 'quarter', yKey: 'beta', yName: 'Beta' },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  stage.select<(typeof SIDES)[number]>('position', { options: SIDES.map((s) => ({ value: s, label: s })), value: position, onChange: (v) => ((position = v), redraw()) });
  stage.slider('spacing', { min: 0, max: 80, step: 4, value: spacing, onInput: (v) => ((spacing = v), redraw()) });
  if (stage.preview) stage.every(1400, (i) => {
    position = SIDES[(i + 1) % 4]!;
    spacing = 8 + (i % 3) * 20;
    stage.say(`position: ${position}, spacing: ${spacing}`);
    redraw();
  });
  return stage.dispose;
}
