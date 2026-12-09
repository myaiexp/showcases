// Loading Overlay: the loading option shows a spinner overlay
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
  const options = (loading: boolean) => ({
    data,
    loading,
    series: [{ type: 'bar' as const, xKey: 'team', yKey: 'score', yName: 'Score' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  const apply = (loading: boolean) => void chart.update({ ...stage.options, ...options(loading) });
  let on = true;
  stage.button('Toggle loading', { onClick: () => apply((on = !on)) });
  if (stage.preview) stage.every(2400, (i) => apply(i % 2 === 1));
  return stage.dispose;
}
