// Bars on a band scale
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
      const letters = (await csv('alphabet.csv')).slice(0, 8);
      const draw = (paddingInner: number, paddingOuter: number, align: number) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          scale: { x: { type: 'band', paddingInner, paddingOuter, align } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      let inner = 0.2;
      let outer = 0.1;
      let align = 0.5;
      if (stage.bar) {
        slider(stage.bar, 'paddingInner', [0, 0.9, 0.05], inner, (v) => void draw((inner = v), outer, align));
        slider(stage.bar, 'paddingOuter', [0, 0.9, 0.05], outer, (v) => void draw(inner, (outer = v), align));
        slider(stage.bar, 'align', [0, 1, 0.1], align, (v) => void draw(inner, outer, (align = v)));
      }
      await draw(inner, outer, align);
      if (stage.preview) stage.every(1000, (i) => draw([0, 0.3, 0.6, 0.8][i % 4]!, [0, 0.2, 0.5][i % 3]!, 0.5));
    },
  );

export default mount;
