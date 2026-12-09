// Axis Title Orientation: horizontal, vertical and vertical-reversed titles
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Orientation = 'horizontal' | 'vertical' | 'vertical-reversed';
const ORIENTATIONS: Orientation[] = ['vertical', 'horizontal', 'vertical-reversed'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (orientation: Orientation): AgChartOptions => ({
    data: [
      { quarter: 'Q1', sales: 42 },
      { quarter: 'Q2', sales: 58 },
      { quarter: 'Q3', sales: 51 },
      { quarter: 'Q4', sales: 73 },
    ],
    series: [{ type: 'bar', xKey: 'quarter', yKey: 'sales' }],
    axes: {
      y: { type: 'number', title: { text: 'Sales (USD)', orientation } },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('vertical') }));

  const set = (o: Orientation) => {
    if (!stage.preview) stage.say(`title.orientation: '${o}'`);
    void chart.update({ ...stage.options, ...build(o) });
  };
  set('vertical');
  stage.select<Orientation>('Orientation', {
    options: ORIENTATIONS.map((value) => ({ value, label: value })),
    value: 'vertical',
    onChange: set,
  });
  if (stage.preview) stage.every(1500, (i) => set(ORIENTATIONS[(i + 1) % 3]!));
  return stage.dispose;
}
