// Bar Width Ratio: widthRatio scales a bar against its default width
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let ratio = 0.4;
  const build = (): AgChartOptions => ({
    data: [
      { sport: 'Swimming', world: 74, local: 51 },
      { sport: 'Running', world: 60, local: 66 },
      { sport: 'Rowing', world: 38, local: 45 },
      { sport: 'Cycling', world: 52, local: 29 },
    ],
    series: [
      // grouped: false lets each series use the full category width and overlap.
      { type: 'bar', xKey: 'sport', yKey: 'world', yName: 'World', grouped: false, fillOpacity: 0.4 },
      { type: 'bar', xKey: 'sport', yKey: 'local', yName: 'Local', grouped: false, widthRatio: ratio },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`Local series widthRatio: ${ratio}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('widthRatio', { min: 0.1, max: 1, step: 0.1, value: ratio, onInput: (v) => ((ratio = v), apply()) });
  if (stage.preview) stage.every(1200, (i) => ((ratio = [0.4, 0.7, 1, 0.2][i % 4]!), apply()));
  return stage.dispose;
}
