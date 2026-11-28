// Penguin measurements as a scatter matrix: repeatMatrix draws one point mark per field pair
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const penguins = (await csv('penguins.csv')).filter((d) => d.culmen_length_mm !== null);
      const fields = stage.preview
        ? ['culmen_length_mm', 'flipper_length_mm', 'body_mass_g']
        : ['culmen_length_mm', 'culmen_depth_mm', 'flipper_length_mm', 'body_mass_g'];

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'repeatMatrix',
        theme: 'classicDark',
        data: penguins,
        // One field list per direction: the matrix gets a cell for every (x, y) pair.
        encode: { position: fields },
        paddingLeft: stage.preview ? 10 : 60,
        paddingBottom: stage.preview ? 10 : 50,
        children: [
          {
            type: 'point',
            theme: 'classicDark',
            encode: { color: 'species', shape: 'point' },
            style: { r: stage.preview ? 1.2 : 2, fillOpacity: 0.7 },
            axis: stage.preview ? false : undefined,
            legend: stage.preview ? false : { color: { position: 'top' } },
          },
        ],
      });
      await chart.render();
    },
    { height: 620 },
  );

export default mount;
