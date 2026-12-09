// Foundation Theme Parameters: foregroundColor, backgroundColor, accentColor, font
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { city: 'Oslo', rain: 74 },
  { city: 'Bergen', rain: 228 },
  { city: 'Tromso', rain: 98 },
  { city: 'Stavanger', rain: 148 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar: the tooltip colours come from tooltipBackgroundColor and tooltipTextColor.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Rainfall' },
      data,
      legend: { enabled: false },
      theme: {
        baseTheme: 'ag-default',
        params: {
          foregroundColor: '#262a33',
          backgroundColor: '#fff1e5',
          accentColor: '#0d7680',
          fontFamily: ['Georgia', 'serif'],
          fontSize: 14,
          tooltipBackgroundColor: '#fff7ef',
          tooltipTextColor: '#262a33',
        },
      },
      series: [{ type: 'bar', xKey: 'city', yKey: 'rain', yName: 'Rain (mm)' }],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.5) / 4, 0.8));
  }
  return stage.dispose;
}
