// Legend Series Toggling: toggleSeries, preventHidingAll and legend click events
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click a legend item to hide its series; double click to show only it.' });
  let toggleSeries = true;
  let preventHidingAll = false;
  // Only the card sets these: it cannot click the legend, so it hides series through `visible`.
  const hidden = [false, false, false];
  const build = (): AgChartOptions => ({
    data: [
      { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
      { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
      { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
      { month: 'Apr', tea: 32, coffee: 52, cocoa: 9 },
    ],
    series: [
      { type: 'bar', xKey: 'month', yKey: 'tea', yName: 'Tea', visible: !hidden[0] },
      { type: 'bar', xKey: 'month', yKey: 'coffee', yName: 'Coffee', visible: !hidden[1] },
      { type: 'bar', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa', visible: !hidden[2] },
    ],
    legend: {
      toggleSeries,
      preventHidingAll,
      listeners: {
        legendItemClick: (e) => stage.log(`legendItemClick: ${e.text} (was ${e.visible ? 'visible' : 'hidden'})`),
        legendItemDoubleClick: (e) => stage.log(`legendItemDoubleClick: ${e.text}`),
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`toggleSeries: ${toggleSeries}, preventHidingAll: ${preventHidingAll}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.toggle('toggleSeries', { checked: toggleSeries, onChange: (on) => ((toggleSeries = on), apply()) });
  stage.toggle('preventHidingAll', { checked: preventHidingAll, onChange: (on) => ((preventHidingAll = on), apply()) });
  if (stage.preview) {
    stage.every(1000, (i) => {
      hidden[i % 3] = !hidden[i % 3];
      apply();
    });
  }
  return stage.dispose;
}
