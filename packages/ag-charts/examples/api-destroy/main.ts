// Destroying a Chart: destroy() releases the chart and its canvas
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { team: 'Red', score: 71 },
  { team: 'Blue', score: 64 },
  { team: 'Green', score: 80 },
  { team: 'Gold', score: 58 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let chart: ReturnType<typeof AgCharts.create> | null = null;
  const create = () => {
    if (chart) return;
    chart = stage.own(
      AgCharts.create({
        ...stage.options,
        title: { text: 'A live chart' },
        data,
        series: [{ type: 'bar', xKey: 'team', yKey: 'score', yName: 'Score' }],
      }),
    );
    stage.say('created');
  };
  const destroy = () => {
    if (!chart) return;
    // stage.drop destroys the chart now and forgets it, so cleanup does not destroy it twice.
    stage.drop(chart);
    chart = null;
    stage.say('destroy() called: the container is empty');
  };
  create();
  stage.button('Destroy', { onClick: destroy });
  stage.button('Create', { onClick: create });
  if (stage.preview) stage.every(1800, (i) => (i % 2 === 0 ? destroy() : create()));
  return stage.dispose;
}
