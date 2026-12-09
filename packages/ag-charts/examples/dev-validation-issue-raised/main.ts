// Validation Issue Events: issueRaised receives every issue; consoleOn filters
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { product: 'Tea', units: 40 },
  { product: 'Coffee', units: 75 },
  { product: 'Cocoa', units: 28 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Apply the invalid option and read the issues the callback received.' });

  let opacity = 1;
  const options = (): AgChartOptions => ({
    data,
    series: [{ type: 'bar', xKey: 'product', yKey: 'units', fillOpacity: opacity }],
    validations: {
      // Console output is off, so the only report is the callback below.
      consoleOn: [],
      issueRaised: (event) => stage.log(`${event.severity}: ${event.message}`),
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));

  const apply = (next: number) => {
    opacity = next;
    if (!stage.preview) stage.say(`fillOpacity: ${next}`);
    void chart.update({ ...stage.options, ...options() });
  };
  if (!stage.preview) stage.say('fillOpacity: 1');
  stage.button('Apply invalid fillOpacity (12)', { onClick: () => apply(12) });
  stage.button('Apply valid fillOpacity (0.6)', { onClick: () => apply(0.6) });
  if (stage.preview) stage.every(1500, (i) => apply(i % 2 === 0 ? 12 : 0.6));
  return stage.dispose;
}
