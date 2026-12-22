// Legend Item Padding: item.padding, item.maxWidth and marker.padding
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let itemPad = 16;
  let markerPad = 8;
  const build = (): AgChartOptions => ({
    data: [
      { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
      { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
      { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
    ],
    series: [
      { type: 'bar', xKey: 'month', yKey: 'tea', yName: 'Tea' },
      { type: 'bar', xKey: 'month', yKey: 'coffee', yName: 'Coffee' },
      { type: 'bar', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa' },
    ],
    legend: {
      border: { stroke: '#667', strokeWidth: 1 },
      item: {
        maxWidth: 130,
        padding: { top: 4, right: itemPad, bottom: 4, left: itemPad },
        marker: { padding: markerPad },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`item.padding: ${itemPad} left and right, item.marker.padding: ${markerPad}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('item padding', { min: 0, max: 40, step: 2, value: itemPad, onInput: (v) => ((itemPad = v), apply()) });
  stage.slider('marker padding', { min: 0, max: 30, step: 2, value: markerPad, onInput: (v) => ((markerPad = v), apply()) });
  if (stage.preview) stage.every(1400, (i) => {
    itemPad = [16, 4, 30][i % 3]!;
    markerPad = [8, 2, 20][i % 3]!;
    apply();
  });
  return stage.dispose;
}
