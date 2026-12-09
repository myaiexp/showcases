// Log Axis: equal percentage changes get equal distances
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Base = number;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const data = Array.from({ length: 9 }, (_, i) => ({ year: 2018 + i, users: Math.round(3 * 4.4 ** i) }));

  const build = (base: Base, spaced: boolean): AgChartOptions => ({
    data,
    series: [{ type: 'line', xKey: 'year', yKey: 'users', yName: 'Users' }],
    axes: {
      x: { type: 'number', nice: false, label: { format: 'd' } },
      y: {
        type: 'log',
        base,
        // minSpacing thins the ticks when a base gives too many.
        interval: spaced ? { minSpacing: 80 } : undefined,
        title: { text: 'Users (log scale)' },
      },
    },
  });
  let base: Base = 10;
  let spaced = false;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(base, spaced) }));
  const apply = () => {
    if (!stage.preview) stage.say(`base: ${base === 10 ? 10 : base === 2 ? 2 : 'Math.E'}, interval.minSpacing: ${spaced ? 80 : 'default'}`);
    void chart.update({ ...stage.options, ...build(base, spaced) });
  };
  apply();
  stage.select<Base>('Base', {
    options: [
      { value: 10, label: '10 (default)' },
      { value: 2, label: '2 (binary)' },
      { value: Math.E, label: 'Math.E (natural)' },
    ],
    value: 10,
    onChange: (b) => {
      base = b;
      apply();
    },
  });
  stage.toggle('minSpacing: 80', {
    checked: false,
    onChange: (on) => {
      spaced = on;
      apply();
    },
  });
  if (stage.preview) stage.every(1600, (i) => ((base = ([10, 2, Math.E] as Base[])[(i + 1) % 3]!), apply()));
  return stage.dispose;
}
