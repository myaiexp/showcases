// A fisheye lens over a dense scatter plot: the fisheye interaction follows the pointer
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { ghost } from '../../shared/ghost.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('athletes.csv')).filter((d) => d.weight !== null && d.height !== null && d.id % (stage.preview ? 10 : 2) === 0);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (distortion: number) => {
      chart.options({
        type: 'point',
        data,
        encode: { x: 'weight', y: 'height', color: 'sex', shape: 'point' },
        style: { r: 1.5, fillOpacity: 0.6 },
        axis: { x: { title: 'weight (kg)' }, y: { title: 'height (m)' } },
        legend: stage.preview ? false : { color: { position: 'top' } },
        // The interaction moves the focus of a fisheye coordinate transform to the pointer. The
        // docs list radius/distortion options; in 5.4.8 the strength is the transform's own
        // distortionX/Y, so it is declared here and the interaction picks it up.
        coordinate: { transform: [{ type: 'fisheye', distortionX: distortion, distortionY: distortion }] },
        interaction: { fisheye: true },
      });
      return chart.render();
    };
    await draw(3);

    if (stage.bar) slider(stage.bar, 'distortion', [0.5, 8, 0.5], 3, (v) => draw(v));
    if (stage.preview) {
      const pointer = ghost(stage);
      const loop: [number, number][] = [[0.7, 0.3], [0.6, 0.7], [0.3, 0.6], [0.35, 0.3], [0.5, 0.45]];
      pointer.move(0.5, 0.45);
      void pointer.glide(loop, 6000);
      stage.every(6100, () => pointer.glide(loop, 6000));
    }
  });

export default mount;
