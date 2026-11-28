// Force-directed graph
import { Chart } from '@antv/g2';
import { schemeTableau10 } from 'd3';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'forceGraph',
        data: { value: await json('miserable.json') },
        scale: { color: { range: schemeTableau10 as string[] } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
