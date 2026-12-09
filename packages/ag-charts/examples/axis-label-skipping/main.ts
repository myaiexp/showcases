// Axis Label Skipping: labels closer than minSpacing are dropped
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { walk } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const values = walk(36, 50, 8, 5);
  const data = values.map((reading, i) => ({ hour: `${String(i).padStart(2, '0')}h`, reading }));

  const build = (minSpacing: number): AgChartOptions => ({
    data,
    series: [{ type: 'line', xKey: 'hour', yKey: 'reading', yName: 'Reading' }],
    axes: { x: { type: 'category', label: { autoRotate: false, minSpacing } } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(10) }));
  const set = (minSpacing: number) => {
    if (!stage.preview) stage.say(`label.minSpacing: ${minSpacing}`);
    void chart.update({ ...stage.options, ...build(minSpacing) });
  };
  set(10);
  stage.slider('minSpacing', { min: 0, max: 60, step: 5, value: 10, onInput: set });
  if (stage.preview) stage.every(1300, (i) => set([0, 10, 30, 60][i % 4]!));
  return stage.dispose;
}
