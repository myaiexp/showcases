// Fixed Chart Size: width and height override auto-sizing
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', sales: 62 },
  { month: 'Feb', sales: 71 },
  { month: 'Mar', sales: 58 },
  { month: 'Apr', sales: 84 },
  { month: 'May', sales: 79 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let width = Math.round(stage.width * 0.6);
  let height = Math.round(stage.height * 0.6);
  const options = () => ({
    data,
    width,
    height,
    background: { fill: '#243557' },
    title: { text: `${width} x ${height}` },
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'month', yKey: 'sales', yName: 'Sales' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  stage.slider('width', { min: 240, max: stage.width, step: 10, value: width, onInput: (v) => ((width = v), redraw()) });
  stage.slider('height', { min: 180, max: stage.height, step: 10, value: height, onInput: (v) => ((height = v), redraw()) });
  if (stage.preview) stage.every(120, (i) => {
    const k = 0.5 + 0.3 * Math.sin(i / 8);
    width = Math.round(stage.width * k);
    height = Math.round(stage.height * (0.4 + 0.5 * k));
    redraw();
  });
  return stage.dispose;
}
