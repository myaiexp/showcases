// Vertical Alignment of Segments: verticalAlign on mixed-size title segments
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', spend: 120 },
  { quarter: 'Q2', spend: 150 },
  { quarter: 'Q3', spend: 135 },
  { quarter: 'Q4', spend: 180 },
];
type Align = 'baseline' | 'middle' | 'bottom';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (verticalAlign: Align) => ({
    data,
    title: {
      text: [
        { text: '🚀 ', fontSize: 36, verticalAlign },
        { text: 'Quarterly ', fontSize: 16, verticalAlign },
        { text: 'Spending ', fontSize: 28, verticalAlign },
        { text: 'Growth', fontSize: 20, verticalAlign },
      ],
    },
    subtitle: { text: `verticalAlign: ${verticalAlign}` },
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'quarter', yKey: 'spend', yName: 'Spend' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('baseline') }));
  const aligns: Align[] = ['baseline', 'middle', 'bottom'];
  stage.select<Align>('verticalAlign', {
    options: aligns.map((a) => ({ value: a, label: a })),
    value: 'baseline',
    onChange: (a) => void chart.update({ ...stage.options, ...options(a) }),
  });
  if (stage.preview) stage.every(1600, (i) => void chart.update({ ...stage.options, ...options(aligns[(i + 1) % 3]!) }));
  return stage.dispose;
}
