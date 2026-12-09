// Theme Parameter References: colours derived with ref and mix
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', revenue: 42 },
  { month: 'Feb', revenue: 51 },
  { month: 'Mar', revenue: 47 },
  { month: 'Apr', revenue: 63 },
  { month: 'May', revenue: 58 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (hue: number): AgChartOptions => ({
    data,
    legend: { enabled: false },
    theme: {
      baseTheme: 'ag-default-dark',
      params: {
        accentColor: `hsl(${hue}, 80%, 60%)`,
        backgroundColor: '#13192b',
        foregroundColor: { ref: 'accentColor', mix: 0.85, onto: 'backgroundColor' },
        axisLineColor: { ref: 'accentColor', mix: 0.5 },
      },
    },
    series: [{ type: 'bar', xKey: 'month', yKey: 'revenue', yName: 'Revenue', fill: { ref: 'accentColor' } }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(210) }));
  stage.slider('Accent hue', { min: 0, max: 360, step: 5, value: 210, onInput: (v) => void chart.update({ ...stage.options, ...options(v) }) });
  if (stage.preview) stage.every(250, (i) => void chart.update({ ...stage.options, ...options((210 + i * 12) % 360) }));
  return stage.dispose;
}
