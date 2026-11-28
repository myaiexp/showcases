// Penguin body mass per species as a line from lowest to highest with a tick at the median
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const penguins = (await csv('penguins.csv')).filter((d) => d.body_mass_g != null);

      chart.options({
        type: 'view',
        data: penguins,
        paddingLeft: 80,
        children: [
          { type: 'point', encode: { x: 'body_mass_g', y: 'species' }, style: { fillOpacity: 0.3 }, tooltip: false },
          { type: 'link', encode: { x: 'body_mass_g', y: 'species' }, transform: [{ type: 'groupY', x: 'min', x1: 'max' }], style: { stroke: '#ffb020', lineWidth: 2 } },
          { type: 'point', encode: { y: 'species', x: 'body_mass_g', shape: 'line', size: 12 }, transform: [{ type: 'groupY', x: 'median' }], style: { stroke: '#fff', lineWidth: 2 } },
        ],
        axis: { x: { title: 'body mass (g)' } },
      });
      await chart.render();
    },
  );

export default mount;
