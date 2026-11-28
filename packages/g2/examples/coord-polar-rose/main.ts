// US population by year as a rose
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
      const population = await csv('population.csv'); // year, age, sex, people
      const draw = (start: number, end: number, inner: number) => {
        chart.options({
          type: 'interval',
          data: population,
          encode: { x: 'year', y: 'people', color: 'year' },
          transform: [{ type: 'groupX', y: 'sum' }],
          scale: { y: { type: 'sqrt' }, color: { palette: 'turbo' } },
          coordinate: { type: 'polar', startAngle: start, endAngle: end, innerRadius: inner },
          animate: { enter: { type: 'waveIn' } },
          axis: { y: false, x: { labelFontSize: stage.preview ? 8 : 12 } },
          legend: false,
        });
        return chart.render();
      };
      let start = -Math.PI / 2;
      let end = (Math.PI * 3) / 2;
      let inner = 0;
      if (stage.bar) {
        slider(stage.bar, 'startAngle (deg)', [-180, 90, 5], -90, (v) => void draw((start = (v * Math.PI) / 180), end, inner));
        slider(stage.bar, 'endAngle (deg)', [90, 360, 5], 270, (v) => void draw(start, (end = (v * Math.PI) / 180), inner));
        slider(stage.bar, 'innerRadius', [0, 0.8, 0.05], inner, (v) => void draw(start, end, (inner = v)));
      }
      await draw(start, end, inner);
    },
  );

export default mount;
