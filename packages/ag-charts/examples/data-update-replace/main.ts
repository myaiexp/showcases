// Replacing Options with update: the full options swap the whole chart
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const revenue: AgChartOptions = {
  title: { text: 'Quarterly revenue' },
  data: [
    { quarter: 'Q1', revenue: 12 },
    { quarter: 'Q2', revenue: 15 },
    { quarter: 'Q3', revenue: 14 },
    { quarter: 'Q4', revenue: 19 },
  ],
  series: [{ type: 'bar', xKey: 'quarter', yKey: 'revenue', yName: 'Revenue ($M)' }],
  axes: { y: { type: 'number', title: { text: '$M' } } },
};

const weather: AgChartOptions = {
  title: { text: 'Daily temperature' },
  data: [
    { day: 'Mon', low: 4, high: 11 },
    { day: 'Tue', low: 6, high: 13 },
    { day: 'Wed', low: 3, high: 9 },
    { day: 'Thu', low: 5, high: 12 },
    { day: 'Fri', low: 8, high: 16 },
  ],
  series: [
    { type: 'line', xKey: 'day', yKey: 'high', yName: 'High' },
    { type: 'line', xKey: 'day', yKey: 'low', yName: 'Low' },
  ],
  axes: { y: { type: 'number', title: { text: '°C' } } },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let showRevenue = true;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...revenue }));

  // update takes the complete options, so nothing of the previous chart is left behind.
  const swap = () => {
    showRevenue = !showRevenue;
    if (!stage.preview) stage.say(showRevenue ? 'update(revenue options)' : 'update(weather options)');
    void chart.update({ ...stage.options, ...(showRevenue ? revenue : weather) });
  };
  if (!stage.preview) stage.say('update(revenue options)');
  stage.button('Swap options', { onClick: swap });
  stage.every(stage.preview ? 1800 : 3000, swap);
  return stage.dispose;
}
