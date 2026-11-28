// Zoom with the mouse wheel through the sliders: sliderWheel turns wheel steps into slider moves
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { ghost } from '../../shared/ghost.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('seattle-weather.csv');

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (wheelSensitivity: number) => {
      chart.options({
        type: 'point',
        data,
        encode: { x: 'date', y: 'temp_max', color: 'temp_max', shape: 'point' },
        scale: { color: { type: 'sequential', palette: 'turbo' } },
        style: { r: 2 },
        axis: { y: { title: 'high (°C)' }, x: { title: false } },
        legend: false,
        slider: { x: true, y: true },
        // Scrolling over the plot zooms both sliders around the pointer.
        interaction: { sliderWheel: { wheelSensitivity, minRange: 0.02 } },
      });
      return chart.render();
    };
    await draw(0.05);

    if (stage.bar) slider(stage.bar, 'wheelSensitivity', [0.01, 0.2, 0.01], 0.05, (v) => draw(v));
    if (stage.preview) {
      // Wheel in for a while, then back out, over a spot in the summer of 2013.
      const pointer = ghost(stage);
      pointer.move(0.4, 0.35);
      stage.every(110, (i) => {
        const t = i % 50;
        pointer.wheel(0.4, 0.35, t < 25 ? -60 : 60);
      });
    }
  });

export default mount;
