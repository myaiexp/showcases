// Multi-Style Title: an array of text segments with their own fonts
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { year: '2022', growth: 4 },
  { year: '2023', growth: 7 },
  { year: '2024', growth: 11 },
  { year: '2025', growth: 16 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: {
        text: [
          { text: '2025', fontStyle: 'italic' },
          { text: ' Financial Growth ', fontSize: 26 },
          { text: 'Overview', color: '#ff7f0e', fontFamily: 'monospace' },
        ],
      },
      subtitle: { text: [{ text: 'Growth in ' }, { text: 'percent', fontWeight: 'bold' }, { text: ' per year', color: '#8aa0c8' }] },
      data,
      legend: { enabled: false },
      series: [{ type: 'bar', xKey: 'year', yKey: 'growth', yName: 'Growth' }],
    }),
  );
  return stage.dispose;
}
