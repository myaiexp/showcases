// Axis Label Font Size Reduction: minimumFontSize shrinks labels to fit
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (shrink: boolean, maxWidth: number): AgChartOptions => ({
    data: [
      { team: 'Customer Support', tickets: 340 },
      { team: 'Platform Engineering', tickets: 210 },
      { team: 'Quality Assurance', tickets: 275 },
      { team: 'Developer Relations', tickets: 120 },
    ],
    series: [{ type: 'bar', xKey: 'team', yKey: 'tickets', yName: 'Tickets' }],
    axes: {
      x: {
        type: 'category',
        // Each label picks the largest size between fontSize and minimumFontSize at which it fits.
        label: { fontSize: 14, maxWidth, minimumFontSize: shrink ? 8 : undefined, autoRotate: false },
      },
    },
  });
  let shrink = true;
  let maxWidth = 90;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(shrink, maxWidth) }));
  const apply = () => {
    if (!stage.preview) stage.say(`label: { maxWidth: ${maxWidth}, minimumFontSize: ${shrink ? 8 : 'unset'} }`);
    void chart.update({ ...stage.options, ...build(shrink, maxWidth) });
  };
  apply();
  stage.toggle('minimumFontSize: 8', {
    checked: shrink,
    onChange: (on) => {
      shrink = on;
      apply();
    },
  });
  stage.slider('maxWidth', {
    min: 40,
    max: 200,
    step: 10,
    value: maxWidth,
    onInput: (v) => {
      maxWidth = v;
      apply();
    },
  });
  if (stage.preview) stage.every(1500, (i) => ((shrink = i % 2 === 1), apply()));
  return stage.dispose;
}
