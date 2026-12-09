// Axis Label Collision Avoidance: wrap, shrink, rotate or skip crowded labels
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const SHORT = ['Oslo', 'Lima', 'Kyoto', 'Cairo', 'Perth', 'Quito', 'Dakar', 'Hanoi', 'Turin', 'Accra', 'Tunis', 'Sofia'];
const LONG = [
  'Oslo, Norway', 'Lima, Peru', 'Kyoto, Japan', 'Cairo, Egypt', 'Perth, Australia', 'Quito, Ecuador',
  'Dakar, Senegal', 'Hanoi, Vietnam', 'Turin, Italy', 'Accra, Ghana', 'Tunis, Tunisia', 'Sofia, Bulgaria',
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Resize the window to see labels wrap, rotate and skip.' });
  const rand = seeded(30);
  const values = SHORT.map(() => Math.round(20 + rand() * 60));

  const build = (avoid: boolean, long: boolean): AgChartOptions => ({
    data: (long ? LONG : SHORT).map((city, i) => ({ city, visitors: values[i]! })),
    series: [{ type: 'bar', xKey: 'city', yKey: 'visitors', yName: 'Visitors (k)' }],
    axes: { x: { type: 'category', label: { avoidCollisions: avoid } } },
  });
  let avoid = true;
  let long = true;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(avoid, long) }));
  const apply = () => {
    if (!stage.preview) stage.say(`label.avoidCollisions: ${avoid}`);
    void chart.update({ ...stage.options, ...build(avoid, long) });
  };
  apply();
  stage.toggle('avoidCollisions', {
    checked: true,
    onChange: (on) => {
      avoid = on;
      apply();
    },
  });
  stage.select<boolean>('Label length', {
    options: [
      { value: true, label: 'Long labels' },
      { value: false, label: 'Short labels' },
    ],
    value: true,
    onChange: (l) => {
      long = l;
      apply();
    },
  });
  if (stage.preview) stage.every(1600, (i) => ((avoid = i % 2 === 1), apply()));
  return stage.dispose;
}
