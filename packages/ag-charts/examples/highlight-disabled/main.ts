// Highlighting Switched Off: highlight.enabled globally and per series
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { region: 'North', actual: 82, target: 90 },
  { region: 'South', actual: 64, target: 70 },
  { region: 'East', actual: 91, target: 85 },
  { region: 'West', actual: 73, target: 80 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover Actual, then Target: only Actual highlights.' });
  let enabled = true;
  const options = () => ({
    title: { text: enabled ? 'highlight.enabled: true' : 'highlight.enabled: false' },
    data,
    highlight: { enabled },
    series: [
      // The per-series flag wins over the chart-level one.
      { type: 'bar' as const, xKey: 'region', yKey: 'target', yName: 'Target', highlight: { enabled: false }, grouped: false, fillOpacity: 0.35 },
      { type: 'bar' as const, xKey: 'region', yKey: 'actual', yName: 'Actual', grouped: false, widthRatio: 0.55 },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  stage.toggle('Chart highlight', {
    checked: true,
    onChange: (on) => {
      enabled = on;
      void chart.update({ ...stage.options, ...options() });
    },
  });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.5) / 4, 0.8));
  }
  return stage.dispose;
}
