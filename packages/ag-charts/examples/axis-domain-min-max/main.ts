// Axis Domain: Min and Max: absolute bounds the data cannot move
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (fixed: boolean): AgChartOptions => ({
    data: [
      { day: 'Mon', delta: 12 },
      { day: 'Tue', delta: 35 },
      { day: 'Wed', delta: -18 },
      { day: 'Thu', delta: 64 },
      { day: 'Fri', delta: 27 },
    ],
    series: [{ type: 'bar', xKey: 'day', yKey: 'delta', yName: 'Change' }],
    // With min and max set, the axis is exactly -50 to 150, however small the data is.
    axes: { y: { type: 'number', min: fixed ? -50 : undefined, max: fixed ? 150 : undefined } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (fixed: boolean) => {
    if (!stage.preview) stage.say(fixed ? 'min: -50, max: 150' : 'min and max unset: the domain follows the data');
    void chart.update({ ...stage.options, ...build(fixed) });
  };
  set(true);
  stage.button('min -50, max 150', { onClick: () => set(true) });
  stage.button('Automatic domain', { onClick: () => set(false) });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 1));
  return stage.dispose;
}
