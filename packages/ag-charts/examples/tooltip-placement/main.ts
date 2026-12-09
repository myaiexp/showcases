// Tooltip Placement: place the tooltip around its anchor, with fallbacks
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

import type { AgTooltipPlacement } from 'ag-charts-community';

const data = Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, visits: [34, 52, 41, 66, 58, 79, 63, 88][i] }));
const CHOICES: { label: string; value: AgTooltipPlacement[] }[] = [
  { label: 'top', value: ['top'] },
  { label: 'bottom', value: ['bottom'] },
  { label: 'left', value: ['left'] },
  { label: 'right', value: ['right'] },
  { label: 'left, then right', value: ['left', 'right'] },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover the first point with "left, then right": there is no room on the left, so it falls back.' });
  const options = (placement: AgTooltipPlacement[]) => ({
    data,
    series: [{ type: 'line' as const, xKey: 'week', yKey: 'visits', yName: 'Visits' }],
    legend: { enabled: false },
    tooltip: { position: { anchorTo: 'node' as const, placement, offset: 14 } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(['top']) }));
  const apply = (i: number) => {
    const choice = CHOICES[i % CHOICES.length]!;
    stage.say(`placement: ${choice.label}`);
    void chart.update({ ...stage.options, ...options(choice.value) });
  };
  stage.select('Placement', {
    options: CHOICES.map((c, i) => ({ value: i, label: c.label })),
    value: 0,
    onChange: apply,
  });
  if (stage.preview) {
    const g = ghost(stage);
    apply(0);
    stage.every(1500, (i) => {
      if (i % 2 === 0) apply(Math.floor(i / 2) + 1);
      g.move(i % 2 === 0 ? 0.06 : 0.5, 0.5);
    });
  }
  return stage.dispose;
}
