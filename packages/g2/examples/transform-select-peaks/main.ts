// Index lines with a text mark at each one's highest point
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const indices = await csv('indices.csv');
      const selectors = ['max', 'min', 'first', 'last', 'median'] as const;
      const draw = (selector: (typeof selectors)[number]) => {
        chart.options({
          type: 'view',
          data: indices,
          paddingRight: 60,
          children: [
            { type: 'line', encode: { x: 'Date', y: 'Close', color: 'Symbol' } },
            {
              type: 'text',
              encode: { x: 'Date', y: 'Close', series: 'Symbol', color: 'Symbol', text: 'Symbol' },
              transform: [{ type: 'select', channel: 'y', selector }],
              style: { dx: 14, fontWeight: 'bold' },
              tooltip: false,
            },
            {
              type: 'point',
              encode: { x: 'Date', y: 'Close', series: 'Symbol', color: 'Symbol' },
              transform: [{ type: 'select', channel: 'y', selector }],
              tooltip: false,
            },
          ],
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'selector', selectors, 'max', (v) => void draw(v));
      await draw('max');
      if (stage.preview) stage.every(1400, (i) => draw(selectors[i % selectors.length]!));
    },
  );

export default mount;
