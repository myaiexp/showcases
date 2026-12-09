// Series Area Padding: seriesArea.padding keeps data away from the axes
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 8 }, (_, i) => ({ day: `D${i + 1}`, temp: [3, 7, 12, 18, 21, 16, 9, 4][i]! }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (padding: number) => ({
    data,
    legend: { enabled: false },
    seriesArea: { padding, border: { enabled: true, stroke: '#5aa9ff', strokeWidth: 1 } },
    series: [{ type: 'line' as const, xKey: 'day', yKey: 'temp', yName: 'Temperature', marker: { size: 12 } }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(0) }));
  const redraw = (v: number) => void chart.update({ ...stage.options, ...options(v) });
  stage.slider('padding', { min: 0, max: 60, step: 2, value: 0, onInput: redraw });
  if (stage.preview) stage.every(150, (i) => redraw(Math.round(30 * (1 + Math.sin(i / 8)) / 2)));
  return stage.dispose;
}
