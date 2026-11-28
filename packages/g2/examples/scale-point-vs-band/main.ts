// A grid of cells drawn on a point scale and on a band scale
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const waffle = await json('waffle.json'); // x, y, index
      const draw = (type: 'point' | 'band') => {
        chart.options({
          type: 'cell',
          data: waffle,
          encode: { x: 'x', y: 'y', color: 'index' },
          scale: { x: { type }, color: { type: 'ordinal', palette: 'tableau10' } },
          style: { stroke: '#111', inset: 2 },
          animate: { enter: { type: 'fadeIn' } },
          legend: false,
          axis: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'x scale', ['point', 'band'] as const, 'point', (v) => void draw(v));
      await draw('point');
      if (stage.preview) stage.every(1600, (i) => draw(i % 2 ? 'band' : 'point'));
    },
  );

export default mount;
