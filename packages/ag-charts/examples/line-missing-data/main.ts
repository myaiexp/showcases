// Line with Missing Data: gaps for null values, connectMissingData to bridge them
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { day: 'Mon', sensor: 18 },
  { day: 'Tue', sensor: 21 },
  { day: 'Wed', sensor: null },
  { day: 'Thu', sensor: 24 },
  { day: 'Fri', sensor: NaN },
  { day: 'Sat', sensor: 22 },
  { day: 'Sun', sensor: 19 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (connectMissingData: boolean) => ({
    title: { text: `connectMissingData: ${connectMissingData}` },
    data,
    legend: { enabled: false },
    series: [{ type: 'line' as const, xKey: 'day', yKey: 'sensor', yName: 'Sensor', connectMissingData }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(false) }));
  stage.toggle('connectMissingData', { checked: false, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) stage.every(1800, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 1) }));
  return stage.dispose;
}
