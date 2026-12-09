// Axis Label Wrapping: how long labels break across lines
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Wrap = 'on-space' | 'always' | 'hyphenate' | 'never';
const WRAPS: Wrap[] = ['on-space', 'always', 'hyphenate', 'never'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (wrapping: Wrap, maxWidth: number): AgChartOptions => ({
    data: [
      { topic: 'Internationalisation', votes: 41 },
      { topic: 'Accessibility review', votes: 63 },
      { topic: 'Electroencephalography', votes: 22 },
      { topic: 'Documentation overhaul', votes: 55 },
    ],
    series: [{ type: 'bar', xKey: 'topic', yKey: 'votes', yName: 'Votes' }],
    axes: { x: { type: 'category', label: { wrapping, maxWidth, autoRotate: false } } },
  });
  let wrapping: Wrap = 'hyphenate';
  let maxWidth = 70;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(wrapping, maxWidth) }));
  const apply = () => {
    if (!stage.preview) stage.say(`label: { wrapping: '${wrapping}', maxWidth: ${maxWidth} }`);
    void chart.update({ ...stage.options, ...build(wrapping, maxWidth) });
  };
  apply();
  stage.select<Wrap>('wrapping', {
    options: WRAPS.map((value) => ({ value, label: value })),
    value: wrapping,
    onChange: (w) => {
      wrapping = w;
      apply();
    },
  });
  stage.slider('maxWidth', {
    min: 40,
    max: 160,
    step: 10,
    value: maxWidth,
    onInput: (v) => {
      maxWidth = v;
      apply();
    },
  });
  if (stage.preview) stage.every(1500, (i) => ((wrapping = WRAPS[(i + 1) % 4]!), apply()));
  return stage.dispose;
}
