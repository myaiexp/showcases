// Bars of different widths from a band scale with flex: each category gets a share of the axis proportional to its weight, here the country's population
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
      const countries = (await csv('gdp2.csv')).filter((d) => (d.continent === 'Europe' || d.continent === 'Asia') && d.Population < 1e8).slice(0, 9);

      chart.options({
        type: 'interval',
        data: countries,
        encode: { x: 'Country', y: 'LifeExpectancy', color: 'continent' },
        scale: {
          x: { type: 'band', flex: countries.map((d) => d.Population), paddingInner: 0.05 },
          y: { domain: [60, 85] },
        },
        axis: { x: { labelTransform: 'rotate(40)', label: !stage.preview }, y: { title: stage.preview ? false : 'life expectancy' } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
