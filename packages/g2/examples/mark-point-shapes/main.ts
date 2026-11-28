// Point shapes
import { Chart } from '@antv/g2';
import { select } from '../../shared/controls.ts';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const cars = (await csv('cars3.csv')).filter((d) => d['power (hp)'] && d['economy (mpg)']).slice(0, 120);
      const shapes = ['point', 'hollowPoint', 'diamond', 'hollowDiamond', 'square', 'triangle', 'hexagon', 'cross', 'plus', 'bowtie'] as const;
      const draw = (shape: (typeof shapes)[number]) => {
        chart.options({
          type: 'point',
          data: cars,
          encode: { x: 'power (hp)', y: 'economy (mpg)', color: 'cylinders', shape, size: 5 },
          scale: { color: { type: 'ordinal' } },
          axis: { x: { title: 'power (hp)' }, y: { title: 'economy (mpg)' } },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'shape', shapes, 'point', (v) => void draw(v));
      await draw(stage.preview ? 'diamond' : 'point');
    },
  );

export default mount;
