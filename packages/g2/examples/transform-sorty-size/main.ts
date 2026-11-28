// Cities as rows of a dot plot, ordered by the size of their dots
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [
        { city: 'Beijing', year: '2020', value: 30 }, { city: 'Shanghai', year: '2020', value: 50 },
        { city: 'Guangzhou', year: '2020', value: 20 }, { city: 'Shenzhen', year: '2020', value: 40 },
        { city: 'Beijing', year: '2021', value: 35 }, { city: 'Shanghai', year: '2021', value: 55 },
        { city: 'Guangzhou', year: '2021', value: 25 }, { city: 'Shenzhen', year: '2021', value: 45 },
      ];
      const draw = (reverse: boolean) => {
        chart.options({
          type: 'point',
          data,
          encode: { x: 'year', y: 'city', color: 'city', size: 'value' },
          transform: [{ type: 'sortY', by: 'size', reverse }],
          scale: { size: { range: [6, 26] } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'reverse', true, (v) => void draw(v));
      await draw(true);
      if (stage.preview) stage.every(1400, (i) => draw(i % 2 === 0));
    },
  );

export default mount;
