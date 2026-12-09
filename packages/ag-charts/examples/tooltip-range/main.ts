// Tooltip Range: how near the pointer must be for a tooltip to show
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const rand = seeded(5);
const data = Array.from({ length: 24 }, () => ({ height: Math.round(150 + rand() * 40), weight: Math.round(50 + rand() * 40) }));
const RANGES: { label: string; value: 'nearest' | 'exact' | number }[] = [
  { label: 'nearest', value: 'nearest' },
  { label: 'exact', value: 'exact' },
  { label: '30 px', value: 30 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Move the pointer into empty space: only nearest still shows a tooltip.' });
  const options = (range: 'nearest' | 'exact' | number) => ({
    data,
    legend: { enabled: false },
    series: [
      { type: 'scatter' as const, xKey: 'height', yKey: 'weight', xName: 'Height', yName: 'Weight', tooltip: { range } },
    ],
    axes: {
      x: { type: 'number' as const, position: 'bottom' as const, title: { text: 'Height (cm)' } },
      y: { type: 'number' as const, position: 'left' as const, title: { text: 'Weight (kg)' } },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('nearest') }));
  const pick = (i: number) => {
    const r = RANGES[i % RANGES.length]!;
    stage.say(`tooltip.range: ${r.label}`);
    void chart.update({ ...stage.options, ...options(r.value) });
  };
  stage.select('Range', { options: RANGES.map((r, i) => ({ value: i, label: r.label })), value: 0, onChange: pick });
  if (stage.preview) {
    const g = ghost(stage);
    pick(0);
    // The pointer rests in the same gap while the range changes.
    stage.every(2200, (i) => {
      pick(i);
      g.move(0.5, 0.5);
    });
  }
  return stage.dispose;
}
