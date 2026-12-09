// Axis Domain: Nice: round the domain out, or use the exact data bounds
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (nice: boolean): AgChartOptions => ({
    data: [
      { sample: 'A', purity: 1.87 },
      { sample: 'B', purity: 34.2 },
      { sample: 'C', purity: 61.5 },
      { sample: 'D', purity: 88.07 },
      { sample: 'E', purity: 47.3 },
    ],
    series: [{ type: 'line', xKey: 'sample', yKey: 'purity', yName: 'Purity (%)' }],
    axes: { y: { type: 'number', nice } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (nice: boolean) => {
    if (!stage.preview) stage.say(nice ? 'nice: true: the axis runs 0 to 100' : 'nice: false: the axis runs 1.87 to 88.07');
    void chart.update({ ...stage.options, ...build(nice) });
  };
  set(true);
  stage.toggle('nice', { checked: true, onChange: set });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 1));
  return stage.dispose;
}
