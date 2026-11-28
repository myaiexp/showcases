// Movie ratings from two sources binned on both axes into a heatmap
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const movies = (await csv('movies.csv')).filter((d) => d['IMDB Rating'] != null && d['Rotten Tomatoes Rating'] != null);
      const draw = (tx: number, ty: number) => {
        chart.options({
          type: 'rect',
          data: movies,
          encode: { x: 'IMDB Rating', y: 'Rotten Tomatoes Rating' },
          transform: [{ type: 'bin', color: 'count', thresholdsX: tx, thresholdsY: ty }],
          style: { inset: 1 },
          scale: { color: { palette: 'magma' } },
          legend: stage.preview ? false : undefined,
          axis: stage.preview ? { x: { title: false }, y: { title: false } } : undefined,
        });
        return chart.render();
      };
      let tx = 20;
      let ty = 20;
      if (stage.bar) {
        slider(stage.bar, 'thresholdsX', [4, 40, 1], tx, (v) => void draw((tx = v), ty));
        slider(stage.bar, 'thresholdsY', [4, 40, 1], ty, (v) => void draw(tx, (ty = v)));
      }
      await draw(tx, ty);
      if (stage.preview) stage.every(1200, (i) => draw([8, 14, 20, 30][i % 4]!, [8, 14, 20, 30][i % 4]!));
    },
  );

export default mount;
