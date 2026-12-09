// Time Axis Parent Levels: a second row of labels for the parent unit
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const rand = seeded(15);
  const data = Array.from({ length: 50 }, (_, i) => ({
    day: new Date(2025, 0, 10 + i),
    orders: Math.round(40 + rand() * 60),
  }));

  const build = (parent: boolean): AgChartOptions => ({
    data,
    series: [{ type: 'bar', xKey: 'day', yKey: 'orders', yName: 'Orders' }],
    axes: {
      x: {
        type: 'unit-time',
        tick: { width: 0 },
        // Labels for the days, formatted per unit.
        label: { format: { day: '%e', month: '%b' } },
        parentLevel: {
          enabled: parent,
          tick: { width: 1 },
          label: { format: { month: '%e\n%b', year: '%b\n%Y' } },
        },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (on: boolean) => {
    if (!stage.preview) stage.say(`parentLevel.enabled: ${on}`);
    void chart.update({ ...stage.options, ...build(on) });
  };
  set(true);
  stage.toggle('parentLevel.enabled', { checked: true, onChange: set });
  if (stage.preview) stage.every(1800, (i) => set(i % 2 === 1));
  return stage.dispose;
}
