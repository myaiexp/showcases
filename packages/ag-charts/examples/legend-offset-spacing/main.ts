// Legend Offset and Spacing: spacing shrinks the plot, offsets only move the legend
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let spacing = 20;
  let xOffset = 0;
  let yOffset = 0;
  const build = (): AgChartOptions => ({
    data: [
      { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
      { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
      { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
      { month: 'Apr', tea: 32, coffee: 52, cocoa: 9 },
    ],
    series: [
      { type: 'bar', xKey: 'month', yKey: 'tea', yName: 'Tea' },
      { type: 'bar', xKey: 'month', yKey: 'coffee', yName: 'Coffee' },
      { type: 'bar', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa' },
    ],
    legend: { spacing, position: { placement: 'right', xOffset, yOffset } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`spacing: ${spacing}, xOffset: ${xOffset}, yOffset: ${yOffset}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('spacing', { min: 0, max: 120, step: 5, value: spacing, onInput: (v) => ((spacing = v), apply()) });
  stage.slider('xOffset', { min: -100, max: 100, step: 5, value: xOffset, onInput: (v) => ((xOffset = v), apply()) });
  stage.slider('yOffset', { min: -100, max: 100, step: 5, value: yOffset, onInput: (v) => ((yOffset = v), apply()) });
  if (stage.preview) {
    stage.every(1300, (i) => {
      spacing = [20, 70, 20, 20][i % 4]!;
      xOffset = [0, 0, -40, 0][i % 4]!;
      yOffset = [0, 0, 40, -60][i % 4]!;
      apply();
    });
  }
  return stage.dispose;
}
