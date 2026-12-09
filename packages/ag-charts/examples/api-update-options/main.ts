// Create and Update: update() takes the full options object
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const rand = seeded(6);
const makeData = () => MONTHS.map((month) => ({ month, sales: Math.round(30 + rand() * 50) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let type: 'bar' | 'line' = 'bar';
  let data = makeData();
  let title = 'Sales';
  // update() wants the whole configuration, so one function builds it every time.
  const options = () => ({
    title: { text: title },
    data,
    legend: { enabled: false },
    series: [{ type, xKey: 'month', yKey: 'sales', yName: 'Sales' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  stage.button('Swap series type', { onClick: () => ((type = type === 'bar' ? 'line' : 'bar'), redraw()) });
  stage.button('New data', { onClick: () => ((data = makeData()), redraw()) });
  stage.button('Rename title', { onClick: () => ((title = title === 'Sales' ? 'Revenue by month' : 'Sales'), redraw()) });
  if (stage.preview) stage.every(1400, (i) => {
    if (i % 3 === 0) type = type === 'bar' ? 'line' : 'bar';
    else data = makeData();
    redraw();
  });
  return stage.dispose;
}
