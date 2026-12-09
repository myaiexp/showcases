// Axis Interval: Placement: ticks and grid lines between categories or on them
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Placement = 'between' | 'on';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (placement: Placement): AgChartOptions => ({
    data: [
      { day: 'Mon', visits: 120 },
      { day: 'Tue', visits: 150 },
      { day: 'Wed', visits: 90 },
      { day: 'Thu', visits: 170 },
      { day: 'Fri', visits: 210 },
      { day: 'Sat', visits: 260 },
    ],
    series: [{ type: 'bar', xKey: 'day', yKey: 'visits', yName: 'Visits' }],
    axes: {
      x: {
        type: 'category',
        interval: { placement },
        // Category grid lines are off by default; the alternating bands make the placement visible.
        gridLine: {
          enabled: true,
          style: [{ fill: '#999', fillOpacity: 0.1, strokeWidth: 0 }, {}],
        },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('between') }));
  const set = (p: Placement) => {
    if (!stage.preview) stage.say(`interval.placement: '${p}'`);
    void chart.update({ ...stage.options, ...build(p) });
  };
  set('between');
  stage.select<Placement>('Placement', {
    options: [
      { value: 'between', label: 'between (default)' },
      { value: 'on', label: 'on' },
    ],
    value: 'between',
    onChange: set,
  });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 0 ? 'on' : 'between'));
  return stage.dispose;
}
