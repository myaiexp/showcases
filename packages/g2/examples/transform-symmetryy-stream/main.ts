// Unemployment by industry stacked around a centre line
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const jobs = await csv('unemployment-by-industry.csv');
      const draw = (centred: boolean) => {
        chart.options({
          type: 'area',
          data: jobs,
          encode: { x: 'date', y: 'unemployed', color: 'industry' },
          transform: centred ? [{ type: 'stackY' }, { type: 'symmetryY' }] : [{ type: 'stackY' }],
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'symmetryY', true, (v) => void draw(v));
      await draw(true);
      if (stage.preview) stage.every(1800, (i) => draw(i % 2 === 0));
    },
  );

export default mount;
