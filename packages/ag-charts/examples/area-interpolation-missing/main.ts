// Area Interpolation and Gaps: smooth areas and connectMissingData
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { day: 'Mon', load: 30 },
  { day: 'Tue', load: 44 },
  { day: 'Wed', load: null },
  { day: 'Thu', load: 52 },
  { day: 'Fri', load: 41 },
  { day: 'Sat', load: 35 },
  { day: 'Sun', load: 28 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (connectMissingData: boolean) => ({
    title: { text: `smooth, connectMissingData: ${connectMissingData}` },
    data,
    legend: { enabled: false },
    series: [{ type: 'area' as const, xKey: 'day', yKey: 'load', yName: 'Load', interpolation: { type: 'smooth' as const }, connectMissingData }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(false) }));
  stage.toggle('connectMissingData', { checked: false, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) stage.every(1800, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 1) }));
  return stage.dispose;
}
