// Colour References in Theme Params: subtleTextColor and tooltip colours by ref
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', online: 120, retail: 90 },
  { month: 'Feb', online: 150, retail: 84 },
  { month: 'Mar', online: 170, retail: 96 },
  { month: 'Apr', online: 210, retail: 88 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar to see the blended tooltip.' });
  const options = (hue: number): AgChartOptions => ({
    title: { text: 'Sales' },
    subtitle: { text: 'Subtle text is the text colour at 60%' },
    data,
    theme: {
      baseTheme: 'ag-default-dark',
      params: {
        accentColor: `hsl(${hue}, 75%, 60%)`,
        subtleTextColor: { ref: 'textColor', mix: 0.6 },
        tooltipBackgroundColor: { ref: 'accentColor', mix: 0.18, onto: 'backgroundColor' },
      },
    },
    series: [
      { type: 'bar', xKey: 'month', yKey: 'online', yName: 'Online' },
      { type: 'bar', xKey: 'month', yKey: 'retail', yName: 'Retail' },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(180) }));
  stage.slider('Accent hue', { min: 0, max: 360, step: 5, value: 180, onInput: (v) => void chart.update({ ...stage.options, ...options(v) }) });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(900, (i) => {
      g.move(((i % 4) + 0.5) / 4, 0.8);
      void chart.update({ ...stage.options, ...options((180 + i * 30) % 360) });
    });
  }
  return stage.dispose;
}
