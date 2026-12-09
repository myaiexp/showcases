// Caption Fills and Borders: fill, border and padding on title and subtitle
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { team: 'Ops', hours: 128 },
  { team: 'Dev', hours: 164 },
  { team: 'Design', hours: 96 },
  { team: 'Sales', hours: 110 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: {
        text: 'Hours booked',
        color: '#10253f',
        fill: '#badaff',
        fillOpacity: 0.9,
        cornerRadius: 8,
        padding: { top: 4, right: 14, bottom: 4, left: 14 },
        border: { enabled: true, stroke: '#2c79d5', strokeWidth: 2 },
      },
      subtitle: { text: 'This quarter, by team', color: '#fff', fill: '#33507a', cornerRadius: 8, padding: 5 },
      data,
      legend: { enabled: false },
      series: [{ type: 'bar', xKey: 'team', yKey: 'hours', yName: 'Hours' }],
    }),
  );
  return stage.dispose;
}
