// Shared Highlight Mode: highlight every series at the hovered category
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', north: 24, south: 18, east: 30 },
  { quarter: 'Q2', north: 28, south: 22, east: 26 },
  { quarter: 'Q3', north: 35, south: 27, east: 31 },
  { quarter: 'Q4', north: 31, south: 33, east: 38 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar: with shared, the whole quarter lights up.' });
  const options = (mode: 'single' | 'shared') => ({
    title: { text: `highlight.mode: ${mode}` },
    data,
    highlight: { mode },
    series: ['north', 'south', 'east'].map((yKey) => ({ type: 'bar' as const, xKey: 'quarter', yKey, yName: yKey })),
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('shared') }));
  stage.select<'single' | 'shared'>('Mode', {
    options: [
      { value: 'shared', label: 'shared' },
      { value: 'single', label: 'single' },
    ],
    value: 'shared',
    onChange: (mode) => void chart.update({ ...stage.options, ...options(mode) }),
  });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.2) / 4, 0.8));
    stage.every(4000, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 0 ? 'single' : 'shared') }));
  }
  return stage.dispose;
}
