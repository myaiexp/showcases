// Rose chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const cost = [96, 121, 100, 111, 102, 124, 123, 111, 123, 109, 115, 99, 91, 87, 125, 130, 109, 123, 91, 83, 101, 116, 111, 107];
      const names = ['China', 'Germany', 'USA', 'Japan', 'Korea', 'France', 'Italy', 'Netherlands', 'Belgium', 'UK', 'Canada', 'Russia', 'Mexico', 'India', 'Switzerland', 'Australia', 'Spain', 'Brazil', 'Thailand', 'Indonesia', 'Poland', 'Sweden', 'Austria', 'Czech'];
      chart.options({
        type: 'interval',
        coordinate: { type: 'polar' },
        data: names.map((country, i) => ({ country, cost: cost[i] })),
        encode: { x: 'country', y: 'cost', color: 'country' },
        scale: { y: { nice: true }, color: { palette: 'category20' } },
        axis: { y: { labelFormatter: null }, x: { grid: true, label: !stage.preview } },
        legend: false,
        interaction: { elementHighlight: { background: true } },
      });
      await chart.render();
    },
  );

export default mount;
