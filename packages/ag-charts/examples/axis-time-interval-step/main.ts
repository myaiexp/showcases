// Time Axis Interval Step: interval.step with a unit or a custom step
import { AgCharts, type AgChartOptions, type AgTimeInterval, type AgTimeIntervalUnit } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

type Step = AgTimeIntervalUnit | AgTimeInterval;
const CHOICES: { label: string; step: Step; text: string }[] = [
  { label: 'month', step: 'month', text: "interval.step: 'month'" },
  { label: 'week (Monday epoch)', step: { unit: 'day', step: 7, epoch: new Date('2024-01-01') }, text: "interval.step: { unit: 'day', step: 7, epoch }" },
  { label: 'every 10 days', step: { unit: 'day', step: 10 }, text: "interval.step: { unit: 'day', step: 10 }" },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const rand = seeded(12);
  let v = 50;
  const data = Array.from({ length: 150 }, (_, i) => {
    v += (rand() - 0.5) * 6;
    return { date: new Date(Date.UTC(2025, 0, 1 + i)), score: Math.round(v * 10) / 10 };
  });

  const build = (step: Step): AgChartOptions => ({
    data,
    series: [{ type: 'line', xKey: 'date', yKey: 'score', yName: 'Score', marker: { enabled: false } }],
    axes: {
      x: { type: 'time', interval: { step }, label: { format: '%d %b' } },
      y: { type: 'number' },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(CHOICES[0]!.step) }));
  const set = (i: number) => {
    if (!stage.preview) stage.say(CHOICES[i]!.text);
    void chart.update({ ...stage.options, ...build(CHOICES[i]!.step) });
  };
  set(0);
  stage.select<number>('Interval step', {
    options: CHOICES.map((c, value) => ({ value, label: c.label })),
    value: 0,
    onChange: set,
  });
  if (stage.preview) stage.every(1700, (i) => set((i + 1) % CHOICES.length));
  return stage.dispose;
}
