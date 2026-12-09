// Axis Domain: Preferred Bounds: bounds the data and nice can still extend
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const base = [
  { day: 'Mon', delta: 12 },
  { day: 'Tue', delta: 35 },
  { day: 'Wed', delta: -18 },
  { day: 'Thu', delta: 64 },
  { day: 'Fri', delta: 27 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (scale: number): AgChartOptions => ({
    data: base.map((d) => ({ ...d, delta: Math.round(d.delta * scale) })),
    series: [{ type: 'bar', xKey: 'day', yKey: 'delta', yName: 'Change' }],
    // The domain is at least -50 to 150, and grows when the data leaves that range.
    axes: { y: { type: 'number', preferredMin: -50, preferredMax: 150, nice: true } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(1) }));
  const set = (scale: number) => {
    if (!stage.preview) stage.say(`data scaled x${scale}: the preferred bounds hold until the data goes past them`);
    void chart.update({ ...stage.options, ...build(scale) });
  };
  set(1);
  stage.slider('Data scale', { min: 0.5, max: 5, step: 0.5, value: 1, format: (v) => `x${v}`, onInput: set });
  if (stage.preview) stage.every(1300, (i) => set([1, 3, 5, 0.5][i % 4]!));
  return stage.dispose;
}
