// Series Label Styling: text, fill and border, plus inside and outside styles
import { AgCharts, type AgBarSeriesLabelPlacement, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PLACEMENTS: AgBarSeriesLabelPlacement[] = ['inside-end', 'outside-end', 'inside-center', 'inside-start'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (placement: AgBarSeriesLabelPlacement): AgChartOptions => ({
    data: [
      { team: 'Falcons', wins: 14 },
      { team: 'Otters', wins: 9 },
      { team: 'Herons', wins: 17 },
      { team: 'Badgers', wins: 11 },
      { team: 'Lynx', wins: 6 },
    ],
    series: [
      {
        type: 'bar',
        xKey: 'team',
        yKey: 'wins',
        yName: 'Wins',
        label: {
          enabled: true,
          placement,
          fontWeight: 'bold',
          color: '#10223a',
          fill: '#ffd86f',
          border: { stroke: '#10223a', strokeWidth: 1 },
          cornerRadius: 4,
          padding: 3,
          // These replace the text and box styles when the label ends up inside or outside the bar.
          insideStyle: { color: '#10223a', fill: '#ffd86f' },
          outsideStyle: { color: '#ffffff', fill: '#2b4f81' },
        },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('inside-end') }));
  const set = (p: AgBarSeriesLabelPlacement) => {
    if (!stage.preview) stage.say(`label.placement: '${p}'`);
    void chart.update({ ...stage.options, ...build(p) });
  };
  set('inside-end');
  stage.select<AgBarSeriesLabelPlacement>('placement', { options: PLACEMENTS.map((value) => ({ value, label: value })), value: 'inside-end', onChange: set });
  if (stage.preview) stage.every(1400, (i) => set(PLACEMENTS[(i + 1) % 4]!));
  return stage.dispose;
}
