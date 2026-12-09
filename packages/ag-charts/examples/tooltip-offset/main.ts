// Tooltip Offset: offset, xOffset and yOffset move the tooltip off its anchor
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 7 }, (_, i) => ({ day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]!, orders: [22, 31, 27, 44, 52, 38, 29][i]! }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a point. The tooltip prefers the right and falls back to the left.' });
  let offset = 20;
  let xOffset = 0;
  let yOffset = 0;
  const options = () => ({
    data,
    legend: { enabled: false },
    series: [{ type: 'line' as const, xKey: 'day', yKey: 'orders', yName: 'Orders' }],
    tooltip: {
      position: { anchorTo: 'node' as const, placement: ['right' as const, 'left' as const], offset, xOffset, yOffset },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  stage.slider('offset', { min: 0, max: 60, step: 1, value: offset, onInput: (v) => ((offset = v), redraw()) });
  stage.slider('xOffset', { min: -40, max: 40, step: 1, value: 0, onInput: (v) => ((xOffset = v), redraw()) });
  stage.slider('yOffset', { min: -40, max: 40, step: 1, value: 0, onInput: (v) => ((yOffset = v), redraw()) });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(900, (i) => {
      offset = 4 + ((i * 11) % 50);
      redraw();
      g.move(((i % 6) + 0.5) / 7, 0.5);
    });
  }
  return stage.dispose;
}
