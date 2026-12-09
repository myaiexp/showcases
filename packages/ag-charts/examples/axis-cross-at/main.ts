// Axis Crossing Point: crossAt moves an axis onto a value of the other axis
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { normal, seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

type Placement = 'crossing' | 'edge';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const rand = seeded(4);
  const data = Array.from({ length: 40 }, () => ({ dx: Math.round(normal(rand, 0, 4) * 10) / 10, dy: Math.round(normal(rand, 0, 3) * 10) / 10 }));

  const build = (placement: Placement): AgChartOptions => ({
    data,
    series: [{ type: 'scatter', xKey: 'dx', yKey: 'dy', size: 6 }],
    legend: { enabled: false },
    axes: {
      // Each axis crosses the other at 0, so the chart origin sits in the middle.
      x: {
        type: 'number',
        crossAt: { value: 0, titlePlacement: placement, labelPlacement: placement },
        title: { text: 'Horizontal change' },
      },
      y: {
        type: 'number',
        crossAt: { value: 0, titlePlacement: placement, labelPlacement: placement },
        title: { text: 'Vertical change' },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('crossing') }));
  const set = (p: Placement) => {
    if (!stage.preview) stage.say(`crossAt.titlePlacement and labelPlacement: '${p}'`);
    void chart.update({ ...stage.options, ...build(p) });
  };
  set('crossing');
  stage.select<Placement>('Title and labels', {
    options: [
      { value: 'crossing', label: 'at the crossing' },
      { value: 'edge', label: 'at the edge' },
    ],
    value: 'crossing',
    onChange: set,
  });
  if (stage.preview) stage.every(1800, (i) => set(i % 2 === 0 ? 'edge' : 'crossing'));
  return stage.dispose;
}
