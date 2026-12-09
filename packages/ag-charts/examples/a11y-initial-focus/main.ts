// Initial Keyboard Focus: keyboard.initialFocus picks the first or last item
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, commits: [12, 18, 9, 24, 31, 22, 27, 35][i]! }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Switch the setting, then Tab into the chart to see which bar is focused first.' });
  const options = (initialFocus: 'data-start' | 'data-end') => ({
    title: { text: `initialFocus: ${initialFocus}` },
    data,
    legend: { enabled: false },
    keyboard: { initialFocus },
    series: [{ type: 'bar' as const, xKey: 'week', yKey: 'commits', yName: 'Commits' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('data-start') }));
  stage.select<'data-start' | 'data-end'>('initialFocus', {
    options: [
      { value: 'data-start', label: 'data-start' },
      { value: 'data-end', label: 'data-end' },
    ],
    value: 'data-start',
    onChange: (v) => void chart.update({ ...stage.options, ...options(v) }),
  });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1200, (i) => {
      const end = Math.floor(i / 3) % 2 === 1;
      if (i % 3 === 0) void chart.update({ ...stage.options, ...options(end ? 'data-end' : 'data-start') });
      g.move(end ? 0.94 : 0.06, 0.7);
    });
  }
  return stage.dispose;
}
