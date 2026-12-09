// Active State: setState({ active }) shows a tooltip and highlight from code
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const data = MONTHS.map((month, i) => ({ month, orders: [42, 55, 38, 61, 47, 70][i]! }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a month, or hover: both drive the same active state.' });
  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      // With dataIdKey, a bar's itemId is the value of that field.
      dataIdKey: 'month',
      legend: { enabled: false },
      series: [{ type: 'bar', id: 'orders-bar', xKey: 'month', yKey: 'orders', yName: 'Orders' }],
    }),
  );
  const activate = (month: string) => {
    void chart.setState({ ...chart.getState(), active: { activeItem: { type: 'series-node', seriesId: 'orders-bar', itemId: month } } });
    stage.say(`active: ${month}`);
  };
  stage.select('Active month', { options: MONTHS.map((m) => ({ value: m, label: m })), value: 'Jan', onChange: activate });
  stage.after(300, () => activate('Jan'));
  if (stage.preview) stage.every(1300, (i) => activate(MONTHS[(i + 1) % MONTHS.length]!));
  return stage.dispose;
}
