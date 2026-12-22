// Custom Path Pattern: an SVG path as the repeating tile
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let strokeWidth = 2;
  let scale = 1;
  const build = (): AgChartOptions => ({
    data: [
      { lake: 'Superior', depth: 406 },
      { lake: 'Michigan', depth: 281 },
      { lake: 'Huron', depth: 229 },
      { lake: 'Erie', depth: 64 },
      { lake: 'Ontario', depth: 244 },
    ],
    series: [
      {
        type: 'bar',
        xKey: 'lake',
        yKey: 'depth',
        yName: 'Depth (m)',
        fill: {
          type: 'pattern',
          // The d attribute of an SVG path: a wave across a 16 by 10 tile.
          path: 'M0,6 Q4,1 8,6 T16,6',
          fill: 'none', // a line path has nothing to fill
          stroke: '#9fd3ff',
          strokeWidth,
          scale,
          backgroundFill: '#1b4f8a',
        },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`pattern path with strokeWidth ${strokeWidth} and scale ${scale}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('strokeWidth', { min: 1, max: 6, step: 1, value: strokeWidth, onInput: (v) => ((strokeWidth = v), apply()) });
  stage.slider('scale', { min: 0.5, max: 3, step: 0.5, value: scale, onInput: (v) => ((scale = v), apply()) });
  if (stage.preview) stage.every(1400, (i) => {
    strokeWidth = [2, 4, 1][i % 3]!;
    scale = [1, 2, 0.5][i % 3]!;
    apply();
  });
  return stage.dispose;
}
