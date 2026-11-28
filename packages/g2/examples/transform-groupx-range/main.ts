// Each state's population range as a bar, with a point per age group on top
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
      const states = (await csv('stateages.csv')).filter((d) => ['CA', 'TX', 'NY', 'FL', 'IL', 'PA', 'OH'].includes(d.state));

      chart.options({
        type: 'view',
        data: states,
        coordinate: { transform: [{ type: 'transpose' }] },
        children: [
          {
            type: 'interval',
            encode: { x: 'state', y: 'population' },
            transform: [{ type: 'groupX', y: 'min', y1: 'max' }],
            style: { fillOpacity: 0.35 },
            tooltip: false,
          },
          { type: 'point', encode: { x: 'state', y: 'population', shape: 'point', color: 'age' } },
        ],
        axis: { y: { labelFormatter: '~s' } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
