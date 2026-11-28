// Countries as bubbles with a fisheye transform that magnifies the area around a focus point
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
      const countries = await csv('gdp2.csv');
      const draw = (fx: number, fy: number, d: number) => {
        chart.options({
          type: 'point',
          data: countries,
          encode: { x: 'GDP', y: 'LifeExpectancy', size: 'Population', color: 'continent', shape: 'point' },
          coordinate: { transform: [{ type: 'fisheye', focusX: fx, focusY: fy, distortionX: d, distortionY: d }] },
          scale: { size: { type: 'log', range: [4, 20] } },
          style: { fillOpacity: 0.3, lineWidth: 1 },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      let fx = 0.5;
      let fy = 0.5;
      let d = 2;
      if (stage.bar) {
        slider(stage.bar, 'focusX', [0, 1, 0.05], fx, (v) => void draw((fx = v), fy, d));
        slider(stage.bar, 'focusY', [0, 1, 0.05], fy, (v) => void draw(fx, (fy = v), d));
        slider(stage.bar, 'distortion', [0, 6, 0.5], d, (v) => void draw(fx, fy, (d = v)));
      }
      await draw(fx, fy, d);
      if (stage.preview) stage.every(900, (i) => draw(0.2 + ((i * 0.2) % 0.7), 0.5, 3));
    },
  );

export default mount;
