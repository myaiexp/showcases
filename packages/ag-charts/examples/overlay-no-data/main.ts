// No Data Overlay: an empty dataset shows a message over the chart
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { day: 'Mon', visits: 120 },
  { day: 'Tue', visits: 168 },
  { day: 'Wed', visits: 145 },
  { day: 'Thu', visits: 190 },
  { day: 'Fri', visits: 176 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (rows: typeof data) => ({
    data: rows,
    series: [{ type: 'bar' as const, xKey: 'day', yKey: 'visits', yName: 'Visits' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options([]) }));
  const apply = (rows: typeof data) => void chart.update({ ...stage.options, ...options(rows) });
  stage.button('Load data', { onClick: () => apply(data) });
  stage.button('Clear data', { onClick: () => apply([]) });
  if (stage.preview) stage.every(2200, (i) => apply(i % 2 === 0 ? data : []));
  return stage.dispose;
}
