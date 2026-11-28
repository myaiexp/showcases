// Bubbles that pop in from their centres
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { playSpec } from '../../shared/core-animate.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const countries = await csv('gdp2.csv');

      await playSpec(stage, chart, (duration) => ({
        type: 'point',
        data: countries,
        encode: { x: 'GDP', y: 'LifeExpectancy', size: 'Population', color: 'continent', shape: 'point' },
        scale: { size: { range: [4, 24] }, x: { type: 'log' } },
        style: { fillOpacity: 0.6 },
        animate: { enter: { type: 'zoomIn', duration } },
        legend: false,
      }));
    },
  );

export default mount;
