// Node Click Range: nodeClickRange widens where a click counts
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

type Range = 'exact' | 'nearest' | 'area' | number;
const data = Array.from({ length: 8 }, (_, i) => ({ day: `D${i + 1}`, petrol: Math.round(60 + 25 * Math.sin(i / 1.4) + i * 3) }));
const RANGES: { label: string; value: Range }[] = [
  { label: 'exact', value: 'exact' },
  { label: 'nearest', value: 'nearest' },
  { label: '40 px', value: 40 },
  { label: 'area', value: 'area' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click near, then far from the points under each range.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  const options = (range: Range) => ({
    title: { text: `nodeClickRange: ${String(range)}` },
    data,
    legend: { enabled: false },
    series: [
      {
        type: 'area' as const,
        xKey: 'day',
        yKey: 'petrol',
        yName: 'Petrol',
        marker: { enabled: true },
        nodeClickRange: range,
        listeners: { seriesNodeClick: ({ datum }: { datum: { day: string } }) => note(`hit ${datum.day}`) },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('exact') }));
  const pick = (i: number) => void chart.update({ ...stage.options, ...options(RANGES[i % RANGES.length]!.value) });
  stage.select('Range', { options: RANGES.map((r, i) => ({ value: i, label: r.label })), value: 0, onChange: pick });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1600, (i) => {
      if (i % 2 === 0) pick(i / 2);
      // The click lands between the markers, in the fill below the line.
      else g.click(0.55, 0.8);
    });
  }
  return stage.dispose;
}
