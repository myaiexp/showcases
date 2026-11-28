// Four indices on one scale as growth since the first day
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
      const indices = await csv('indices.csv'); // Symbol, Date, Close
      const bases = ['first', 'last', 'max', 'min', 'mean', 'median'] as const;
      const draw = (basis: (typeof bases)[number]) => {
        chart.options({
          type: 'line',
          data: indices,
          encode: { x: 'Date', y: 'Close', color: 'Symbol' },
          transform: [{ type: 'normalizeY', basis, groupBy: 'color' }],
          scale: { y: { type: 'log' } },
          axis: { y: { title: stage.preview ? false : 'growth (x)' } },
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'basis', bases, 'first', (v) => void draw(v));
      await draw('first');
      if (stage.preview) stage.every(1500, (i) => draw(bases[i % bases.length]!));
    },
  );

export default mount;
