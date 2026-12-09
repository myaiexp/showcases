// Alternating Band Shading: fill and fillOpacity in gridLine.style
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { team: 'Falcons', wins: 14 },
        { team: 'Otters', wins: 9 },
        { team: 'Herons', wins: 17 },
        { team: 'Badgers', wins: 11 },
        { team: 'Lynx', wins: 6 },
      ],
      series: [{ type: 'bar', xKey: 'team', yKey: 'wins', yName: 'Wins' }],
      axes: {
        y: {
          type: 'number',
          gridLine: {
            style: [
              // Shaded band, with no line around it.
              { fill: '#999', fillOpacity: 0.12, strokeWidth: 0 },
              {}, // an unshaded band
            ],
          },
        },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 5) + 0.5) / 5, 0.6));
  }
  return stage.dispose;
}
