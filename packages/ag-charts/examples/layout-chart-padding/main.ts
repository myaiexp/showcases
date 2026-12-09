// Chart Padding: padding reserves a margin around everything
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { team: 'North', wins: 14 },
  { team: 'South', wins: 11 },
  { team: 'East', wins: 17 },
  { team: 'West', wins: 9 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const pad = { top: 20, right: 20, bottom: 20, left: 20 };
  const options = () => ({
    data,
    padding: { ...pad },
    background: { fill: '#2b3f66' },
    title: { text: 'Wins this season' },
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'team', yKey: 'wins', yName: 'Wins' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  for (const side of ['top', 'right', 'bottom', 'left'] as const) {
    stage.slider(side, { min: 0, max: 120, step: 5, value: pad[side], onInput: (v) => ((pad[side] = v), redraw()) });
  }
  if (stage.preview) stage.every(200, (i) => {
    pad.left = Math.round(20 + 50 * (1 + Math.sin(i / 7)) / 2);
    pad.top = Math.round(20 + 30 * (1 + Math.cos(i / 9)) / 2);
    pad.right = pad.left;
    redraw();
  });
  return stage.dispose;
}
