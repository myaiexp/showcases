// Tooltip Symbol: restyle the tooltip's marker and line symbol
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 8 }, (_, i) => ({ hour: `${8 + i}:00`, load: [12, 18, 26, 39, 47, 44, 31, 22][i]! }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a point, then toggle the custom symbol: it applies on the next hover.' });
  let custom = true;
  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [
        {
          type: 'line',
          xKey: 'hour',
          yKey: 'load',
          yName: 'Server load',
          tooltip: {
            renderer: () =>
              custom
                ? {
                    symbol: {
                      marker: { enabled: true, shape: 'star', fill: '#ff5a5a' },
                      line: { enabled: true, stroke: '#ff9f43', lineDash: [4, 3] },
                    },
                  }
                : {},
          },
        },
      ],
    }),
  );
  void chart;
  stage.toggle('Custom symbol', { checked: true, onChange: (on) => (custom = on) });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1200, (i) => {
      custom = Math.floor(i / 4) % 2 === 0;
      stage.say(custom ? 'custom symbol' : 'default symbol');
      g.move(((i % 8) + 0.5) / 8, 0.5);
    });
  }
  return stage.dispose;
}
