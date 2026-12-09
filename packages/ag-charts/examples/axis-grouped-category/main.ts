// Grouped Category Axis: nested labels from an array-valued xKey
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar; labels are grouped by country and region.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { location: ['Europe', 'United Kingdom', 'London'], gold: 27, silver: 23, bronze: 17 },
        { location: ['Europe', 'United Kingdom', 'Manchester'], gold: 12, silver: 8, bronze: 10 },
        { location: ['Asia', 'China', 'Beijing'], gold: 38, silver: 32, bronze: 18 },
        { location: ['Asia', 'China', 'Shanghai'], gold: 20, silver: 15, bronze: 12 },
        { location: ['Asia', 'Japan', 'Tokyo'], gold: 27, silver: 14, bronze: 17 },
        { location: ['North America', 'United States', 'Los Angeles'], gold: 46, silver: 37, bronze: 38 },
        { location: ['North America', 'Canada', 'Toronto'], gold: 8, silver: 6, bronze: 10 },
      ],
      series: [
        { type: 'bar', xKey: 'location', yKey: 'gold', yName: 'Gold', fill: '#e6b422' },
        { type: 'bar', xKey: 'location', yKey: 'silver', yName: 'Silver', fill: '#b8c2cc' },
        { type: 'bar', xKey: 'location', yKey: 'bronze', yName: 'Bronze', fill: '#c07a45' },
      ],
      axes: {
        x: {
          type: 'grouped-category',
          // One entry per level, starting at the leaf level nearest the axis.
          depthOptions: [
            {}, // depth 0: no unique styles
            { label: { fontWeight: 'bold' } }, // depth 1
            { label: { fontSize: 10 } }, // depth 2
          ],
        },
        y: { type: 'number' },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 7) + 0.5) / 7, 0.6));
  }
  return stage.dispose;
}
