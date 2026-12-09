// Series Highlighting: hover a bar segment to dim the rest
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const rand = seeded(3);
const data = MONTHS.map((month) => ({
  month,
  rent: Math.round(900 + rand() * 80),
  food: Math.round(300 + rand() * 120),
  transport: Math.round(100 + rand() * 90),
  leisure: Math.round(120 + rand() * 160),
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a segment or a legend item.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Monthly spending' },
      data,
      series: ['rent', 'food', 'transport', 'leisure'].map((yKey) => ({
        type: 'bar' as const,
        xKey: 'month',
        yKey,
        yName: yKey[0]!.toUpperCase() + yKey.slice(1),
        stacked: true,
      })),
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(900, (i) => g.move(((i % 6) + 0.5) / 6, [0.9, 0.6, 0.35, 0.15][Math.floor(i / 6) % 4]!));
  }
  return stage.dispose;
}
