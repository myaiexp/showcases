// Cross Lines: Long Labels: wrap, shrink and truncate a label inside maxWidth
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const rand = seeded(33);
  let v = 100;
  const data = Array.from({ length: 12 }, (_, month) => {
    v += (rand() - 0.5) * 14;
    return { date: new Date(2025, month, 1), price: Math.round(v) };
  });

  let wrap = true;
  let shrink = false;
  let truncate = false;
  const build = (): AgChartOptions => ({
    data,
    series: [{ type: 'line', xKey: 'date', yKey: 'price', yName: 'Price' }],
    axes: {
      x: {
        type: 'time',
        crossLines: [
          {
            type: 'range',
            range: [new Date(2025, 5, 1), new Date(2025, 7, 1)],
            label: {
              text: 'Summer Promotion: Reduced Pricing in All Stores',
              placement: 'inside-top',
              maxWidth: 120,
              maxHeight: 60,
              wrapping: wrap ? 'on-space' : 'never',
              minimumFontSize: shrink ? 8 : undefined,
              truncate,
            },
          },
        ],
      },
      y: { type: 'number' },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`wrapping: '${wrap ? 'on-space' : 'never'}', minimumFontSize: ${shrink ? 8 : 'unset'}, truncate: ${truncate}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.toggle('wrapping: on-space', { checked: wrap, onChange: (on) => ((wrap = on), apply()) });
  stage.toggle('minimumFontSize: 8', { checked: shrink, onChange: (on) => ((shrink = on), apply()) });
  stage.toggle('truncate', { checked: truncate, onChange: (on) => ((truncate = on), apply()) });
  if (stage.preview) {
    stage.every(1400, (i) => {
      wrap = i % 4 !== 0;
      shrink = i % 4 >= 2;
      truncate = i % 4 === 3;
      apply();
    });
  }
  return stage.dispose;
}
