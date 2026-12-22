// Pie Label Fitting: wrap, shrink and truncate callout and sector labels
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let maxWidth = 70;
  let shrink = true;
  let truncate = true;
  const fit = () => ({ maxWidth, wrapping: 'on-space' as const, truncate, minimumFontSize: shrink ? 10 : undefined });
  const build = (): AgChartOptions => ({
    data: [
      { source: 'Hydroelectric power', terawattHours: 354, share: '33%' },
      { source: 'Natural gas', terawattHours: 271, share: '25%' },
      { source: 'Onshore wind', terawattHours: 186, share: '17%' },
      { source: 'Solar photovoltaic', terawattHours: 142, share: '13%' },
      { source: 'Nuclear', terawattHours: 128, share: '12%' },
    ],
    series: [
      {
        type: 'pie',
        angleKey: 'terawattHours',
        calloutLabelKey: 'source',
        sectorLabelKey: 'share',
        calloutLabel: fit(),
        sectorLabel: fit(),
      },
    ],
    legend: { enabled: false },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`maxWidth: ${maxWidth}, minimumFontSize: ${shrink ? 10 : 'unset'}, truncate: ${truncate}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('maxWidth', { min: 30, max: 200, step: 10, value: maxWidth, onInput: (v) => ((maxWidth = v), apply()) });
  stage.toggle('minimumFontSize: 10', { checked: shrink, onChange: (on) => ((shrink = on), apply()) });
  stage.toggle('truncate', { checked: truncate, onChange: (on) => ((truncate = on), apply()) });
  if (stage.preview) stage.every(1400, (i) => {
    maxWidth = [70, 40, 120][i % 3]!;
    shrink = i % 2 === 0;
    apply();
  });
  return stage.dispose;
}
