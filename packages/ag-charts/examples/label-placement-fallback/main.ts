// Label Placement Fallback: an ordered list of placements and a spacing
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Crowded labels move to the next placement in the list.' });
  let spacing = 6;
  const build = (): AgChartOptions => ({
    data: [
      { x: 10, y: 20, size: 40, city: 'Oslo' },
      { x: 14, y: 22, size: 55, city: 'Bergen' },
      { x: 18, y: 21, size: 30, city: 'Tromso' },
      { x: 12, y: 30, size: 70, city: 'Stavanger' },
      { x: 24, y: 40, size: 45, city: 'Trondheim' },
      { x: 26, y: 38, size: 25, city: 'Bodo' },
      { x: 5, y: 8, size: 60, city: 'Kristiansand' },
      { x: 30, y: 12, size: 35, city: 'Alta' },
    ],
    series: [
      {
        type: 'bubble',
        xKey: 'x',
        yKey: 'y',
        sizeKey: 'size',
        labelKey: 'city',
        minSize: 8,
        maxSize: 36,
        label: {
          enabled: true,
          // Tried in order until one fits without colliding.
          placement: ['top', 'bottom', 'left', 'right'],
          spacing,
        },
      },
    ],
    legend: { enabled: false },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`label: { placement: ['top', 'bottom', 'left', 'right'], spacing: ${spacing} }`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('spacing', { min: 0, max: 30, step: 2, value: spacing, onInput: (v) => ((spacing = v), apply()) });
  if (stage.preview) stage.every(1300, (i) => ((spacing = [6, 0, 20, 12][i % 4]!), apply()));
  return stage.dispose;
}
