// Font Families: fontFamily strings and fallback arrays per element
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', visits: 340 },
  { month: 'Feb', visits: 410 },
  { month: 'Mar', visits: 385 },
  { month: 'Apr', visits: 470 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Visits per month', fontFamily: ['Georgia', 'Times New Roman', 'serif'], fontSize: 24, fontWeight: 'bold' },
      subtitle: { text: 'Serif title, monospace subtitle', fontFamily: 'ui-monospace, Menlo, monospace', fontStyle: 'italic' },
      data,
      legend: { enabled: false },
      axes: {
        x: { type: 'category', position: 'bottom', label: { fontFamily: ['Courier New', 'monospace'], fontSize: 14 } },
        y: { type: 'number', position: 'left', label: { fontFamily: ['Helvetica', 'Arial', 'sans-serif'], fontSize: 12 } },
      },
      series: [{ type: 'bar', xKey: 'month', yKey: 'visits', yName: 'Visits' }],
    }),
  );
  return stage.dispose;
}
