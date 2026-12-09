// Series Area Border: seriesArea.border and cornerRadius frame the plot
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 10 }, (_, i) => ({ day: `D${i + 1}`, load: Math.round(40 + 25 * Math.sin(i / 1.6) + i * 2) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (radius: number) => ({
    data,
    legend: { enabled: false },
    seriesArea: { border: { enabled: true, stroke: '#2c79d5', strokeWidth: 2 }, cornerRadius: radius, padding: 0 },
    series: [{ type: 'line' as const, xKey: 'day', yKey: 'load', yName: 'Load' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(16) }));
  stage.slider('cornerRadius', { min: 0, max: 40, step: 1, value: 16, onInput: (v) => void chart.update({ ...stage.options, ...options(v) }) });
  if (stage.preview) stage.every(200, (i) => void chart.update({ ...stage.options, ...options(Math.round(20 + 18 * Math.sin(i / 6))) }));
  return stage.dispose;
}
