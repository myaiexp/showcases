// Stacked bars whose layers drop in one after the other, bottom to top
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'interval',
        data: [
          { type: 'Apple', year: '2001', value: 260 }, { type: 'Orange', year: '2001', value: 100 }, { type: 'Banana', year: '2001', value: 90 },
          { type: 'Apple', year: '2002', value: 210 }, { type: 'Orange', year: '2002', value: 150 }, { type: 'Banana', year: '2002', value: 30 },
          { type: 'Apple', year: '2003', value: 180 }, { type: 'Orange', year: '2003', value: 190 }, { type: 'Banana', year: '2003', value: 120 },
        ],
        encode: { x: 'year', y: 'value', color: 'type', series: 'type', enterDuration: 1000 },
        transform: [{ type: 'stackEnter', groupBy: 'x', duration: 2000 }],
      });
      await chart.render();
    },
  );

export default mount;
