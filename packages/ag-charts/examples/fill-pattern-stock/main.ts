// Stock Pattern Fills: named patterns over a background fill
import { AgCharts, type AgChartOptions, type AgPatternName } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PATTERNS: AgPatternName[] = [
  'vertical-lines', 'horizontal-lines', 'forward-slanted-lines', 'backward-slanted-lines',
  'squares', 'circles', 'triangles', 'diamonds', 'stars', 'hearts', 'crosses',
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (pattern: AgPatternName): AgChartOptions => ({
    data: [
      { team: 'Red', points: 42 },
      { team: 'Blue', points: 58 },
      { team: 'Green', points: 36 },
      { team: 'Gold', points: 64 },
    ],
    series: [
      {
        type: 'bar',
        xKey: 'team',
        yKey: 'points',
        yName: 'Points',
        fill: { type: 'pattern', pattern, fill: '#ffffff', backgroundFill: '#3b6fb6' },
        stroke: '#3b6fb6',
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('stars') }));
  const set = (p: AgPatternName) => {
    if (!stage.preview) stage.say(`fill: { type: 'pattern', pattern: '${p}' }`);
    void chart.update({ ...stage.options, ...build(p) });
  };
  set('stars');
  stage.select<AgPatternName>('pattern', { options: PATTERNS.map((value) => ({ value, label: value })), value: 'stars', onChange: set });
  if (stage.preview) stage.every(1200, (i) => set(PATTERNS[(i * 3 + 1) % PATTERNS.length]!));
  return stage.dispose;
}
