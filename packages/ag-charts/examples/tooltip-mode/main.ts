// Tooltip Modes: single, shared and compact tooltips on the same data
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', petrol: 120, diesel: 84, electric: 12 },
  { quarter: 'Q2', petrol: 112, diesel: 80, electric: 22 },
  { quarter: 'Q3', petrol: 98, diesel: 76, electric: 35 },
  { quarter: 'Q4', petrol: 90, diesel: 70, electric: 51 },
];
const MODES = ['single', 'shared', 'compact'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover each chart: the same data, three tooltip modes.' });
  // A card has room for one chart that cycles through the modes; the full view shows all three.
  const panes = ctx.preview ? [stage.root] : stage.split(3);
  const charts = panes.map((container, i) =>
    stage.own(
      AgCharts.create({
        ...stage.options,
        container,
        title: { text: `mode: ${MODES[i] ?? 'single'}` },
        data,
        legend: { enabled: false },
        tooltip: { mode: MODES[i] ?? 'single' },
        series: [
          { type: 'line', xKey: 'quarter', yKey: 'petrol', yName: 'Petrol' },
          { type: 'line', xKey: 'quarter', yKey: 'diesel', yName: 'Diesel' },
          { type: 'line', xKey: 'quarter', yKey: 'electric', yName: 'Electric' },
        ],
      }),
    ),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.5) / 4, 0.4));
    stage.every(4000, (i) => {
      const mode = MODES[(i + 1) % 3] ?? 'single';
      void charts[0]?.updateDelta({ title: { text: `mode: ${mode}` }, tooltip: { mode } });
    });
  }
  return stage.dispose;
}
