// No Visible Series Overlay: hiding every series shows a message
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', web: 310, store: 190 },
  { quarter: 'Q2', web: 360, store: 175 },
  { quarter: 'Q3', web: 420, store: 168 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click both legend items to hide the series, or use the button.' });
  const options = (visible: boolean) => ({
    data,
    series: [
      { type: 'bar' as const, xKey: 'quarter', yKey: 'web', yName: 'Web', visible },
      { type: 'bar' as const, xKey: 'quarter', yKey: 'store', yName: 'Store', visible },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  const apply = (visible: boolean) => void chart.update({ ...stage.options, ...options(visible) });
  let shown = true;
  stage.button('Toggle series', { onClick: () => apply((shown = !shown)) });
  if (stage.preview) stage.every(2200, (i) => apply(i % 2 === 1));
  return stage.dispose;
}
