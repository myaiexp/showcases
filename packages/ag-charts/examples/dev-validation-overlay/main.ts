// Validation Overlay: showOverlayOn reports option issues inside the chart
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { product: 'Tea', units: 40 },
  { product: 'Coffee', units: 75 },
  { product: 'Cocoa', units: 28 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Use the button to apply a valid or an invalid option.' });

  const options = (invalid: boolean): AgChartOptions => ({
    data,
    series: [
      // A fillOpacity outside 0 to 1 is not allowed, so the chart reports an issue.
      { type: 'bar', xKey: 'product', yKey: 'units', fillOpacity: invalid ? 12 : 1 },
    ],
    // Show errors and warnings in an overlay, and keep them off the console.
    validations: { showOverlayOn: ['error', 'warning'], consoleOn: [] },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));

  let invalid = true;
  const apply = (next: boolean) => {
    invalid = next;
    if (!stage.preview) stage.say(invalid ? 'fillOpacity: 12 (invalid)' : 'fillOpacity: 1 (valid)');
    void chart.update({ ...stage.options, ...options(invalid) });
  };
  apply(true);
  stage.button('Toggle invalid option', { onClick: () => apply(!invalid) });
  return stage.dispose;
}
