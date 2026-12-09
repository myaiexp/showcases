// Label Orientation: horizontal, vertical or a fallback list
import { AgCharts, type AgChartLabelOrientation, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Choice = AgChartLabelOrientation | 'fallback';
const CHOICES: Choice[] = ['fallback', 'horizontal', 'vertical', 'vertical-reversed'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Resize the window with the fallback list: labels turn when they do not fit flat.' });
  const build = (choice: Choice): AgChartOptions => ({
    data: [
      { month: 'Jan', revenue: 1204000 },
      { month: 'Feb', revenue: 1688000 },
      { month: 'Mar', revenue: 1432000 },
      { month: 'Apr', revenue: 2041000 },
      { month: 'May', revenue: 1876000 },
      { month: 'Jun', revenue: 2290000 },
      { month: 'Jul', revenue: 1980000 },
      { month: 'Aug', revenue: 2410000 },
    ],
    series: [
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'revenue',
        yName: 'Revenue',
        label: {
          enabled: true,
          placement: 'inside-end',
          orientation: choice === 'fallback' ? ['horizontal', 'vertical'] : choice,
          wrapping: 'never',
        },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('fallback') }));
  const set = (c: Choice) => {
    if (!stage.preview) stage.say(c === 'fallback' ? "orientation: ['horizontal', 'vertical']" : `orientation: '${c}'`);
    void chart.update({ ...stage.options, ...build(c) });
  };
  set('fallback');
  stage.select<Choice>('orientation', {
    options: CHOICES.map((value) => ({ value, label: value === 'fallback' ? "['horizontal', 'vertical']" : value })),
    value: 'fallback',
    onChange: set,
  });
  if (stage.preview) stage.every(1400, (i) => set(CHOICES[(i + 1) % 4]!));
  return stage.dispose;
}
