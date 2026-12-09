// Global Formatter: one chart-level formatter for every piece of data text
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Axis labels, series labels and the tooltip all come from one callback.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { quarter: 'Q1', revenue: 124000 },
        { quarter: 'Q2', revenue: 151500 },
        { quarter: 'Q3', revenue: 142250 },
        { quarter: 'Q4', revenue: 198000 },
      ],
      series: [{ type: 'bar', xKey: 'quarter', yKey: 'revenue', yName: 'Revenue', label: { enabled: true } }],
      // Called for every text built from data. Return undefined to leave a value to the defaults.
      formatter: (params) => {
        if (params.type !== 'number') return undefined;
        const value = Number(params.value);
        if (params.source === 'axis-label') return '$' + value / 1000 + 'k';
        if (params.source === 'series-label') return Math.round(value / 1000) + 'k';
        return '$' + value.toLocaleString('en-US');
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 4) + 0.5) / 4, 0.6));
  }
  return stage.dispose;
}
