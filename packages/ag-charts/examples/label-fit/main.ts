// Label Collision Avoidance: wrap, shrink, truncate or hide labels that do not fit
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let maxWidth = 70;
  let wrap = true;
  let shrink = true;
  let truncate = true;
  const build = (): AgChartOptions => ({
    data: [
      { team: 'North', parcels: 3240 },
      { team: 'South', parcels: 2150 },
      { team: 'East', parcels: 4310 },
      { team: 'West', parcels: 2890 },
    ],
    series: [
      {
        type: 'bar',
        xKey: 'team',
        yKey: 'parcels',
        yName: 'Parcels',
        label: {
          enabled: true,
          placement: 'inside-end',
          formatter: ({ value }) => `${value} parcels delivered`,
          maxWidth,
          maxHeight: 54,
          wrapping: wrap ? 'on-space' : 'never',
          minimumFontSize: shrink ? 8 : undefined,
          truncate,
        },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`maxWidth: ${maxWidth}, wrapping: ${wrap ? "'on-space'" : "'never'"}, minimumFontSize: ${shrink ? 8 : 'unset'}, truncate: ${truncate}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('maxWidth', { min: 30, max: 160, step: 10, value: maxWidth, onInput: (v) => ((maxWidth = v), apply()) });
  stage.toggle('wrapping: on-space', { checked: wrap, onChange: (on) => ((wrap = on), apply()) });
  stage.toggle('minimumFontSize: 8', { checked: shrink, onChange: (on) => ((shrink = on), apply()) });
  stage.toggle('truncate', { checked: truncate, onChange: (on) => ((truncate = on), apply()) });
  if (stage.preview) {
    stage.every(1400, (i) => {
      wrap = i % 4 !== 0;
      shrink = i % 4 >= 2;
      truncate = i % 4 !== 1;
      maxWidth = [70, 40, 70, 110][i % 4]!;
      apply();
    });
  }
  return stage.dispose;
}
