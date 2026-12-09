// Label Collision: Always Show and Threshold: what happens to labels that overlap
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { walk } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const data = walk(24, 50, 10, 17).map((load, hour) => ({ hour, load: Math.round(load) }));
  let alwaysShow: boolean | undefined = undefined;
  let threshold = 4;
  const build = (): AgChartOptions => ({
    data,
    series: [
      {
        type: 'line',
        xKey: 'hour',
        yKey: 'load',
        yName: 'Load',
        label: { enabled: true, collision: { alwaysShow, threshold } },
      },
    ],
    axes: { x: { type: 'number', nice: false } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`collision: { alwaysShow: ${alwaysShow ?? 'unset'}, threshold: ${threshold} }`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.select<string>('alwaysShow', {
    options: [
      { value: 'unset', label: 'unset (default)' },
      { value: 'true', label: 'true: keep every label' },
      { value: 'false', label: 'false: hide any overlap' },
    ],
    value: 'unset',
    onChange: (v) => {
      alwaysShow = v === 'unset' ? undefined : v === 'true';
      apply();
    },
  });
  stage.slider('threshold', { min: -6, max: 24, step: 2, value: threshold, onInput: (v) => ((threshold = v), apply()) });
  if (stage.preview) {
    stage.every(1400, (i) => {
      alwaysShow = [undefined, true, false, undefined][i % 4];
      threshold = [4, 4, 4, 16][i % 4]!;
      apply();
    });
  }
  return stage.dispose;
}
