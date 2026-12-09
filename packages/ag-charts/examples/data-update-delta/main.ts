// Updating Data with updateDelta: send only the new data array
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Data is replaced every 2 seconds; the button replaces it now.' });
  const rand = seeded(11);
  const makeData = () => MONTHS.map((month) => ({ month, visitors: Math.round(200 + rand() * 600) }));

  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Visitors per month' },
      data: makeData(),
      series: [{ type: 'bar', xKey: 'month', yKey: 'visitors', yName: 'Visitors' }],
      axes: { y: { type: 'number', min: 0, max: 900 } },
    }),
  );

  // updateDelta takes a partial: only `data` changes, so title, series and axes are kept.
  const refresh = () => {
    void chart.updateDelta({ data: makeData() });
    stage.log('updateDelta({ data })');
  };
  stage.button('Send new data', { onClick: refresh });
  stage.every(stage.preview ? 1400 : 2000, refresh);
  return stage.dispose;
}
