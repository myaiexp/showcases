// A weather dashboard laid out with spaceFlex: rows and columns split by ratio
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const data = await csv('seattle-weather.csv');
      const small = stage.preview;

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        // The outer flex is a column (a 1:2 split); its second child is a row (a 2:1 split).
        type: 'spaceFlex',
        direction: 'col',
        ratio: [1, 2],
        data,
        children: [
          {
            type: 'interval',
            theme: 'classicDark',
            paddingBottom: 0,
            paddingRight: small ? 70 : 220,
            transform: [{ type: 'groupX', y: 'max' }],
            encode: { x: (d: any) => d.date.getUTCDate(), y: 'temp_max', color: '#4ea1ff' },
            axis: { x: false, y: small ? false : { title: 'max high' } },
          },
          {
            type: 'spaceFlex',
            ratio: [2, 1],
            children: [
              {
                type: 'cell',
                theme: 'classicDark',
                paddingRight: 0,
                paddingBottom: small ? 10 : 50,
                // group by x and y, keeping the hottest day of each date-and-month cell.
                transform: [{ type: 'group', color: 'max' }],
                encode: { x: (d: any) => d.date.getUTCDate(), y: (d: any) => d.date.getUTCMonth() + 1, color: 'temp_max' },
                style: { inset: 0.5 },
                axis: small ? false : { x: { title: 'day of month' }, y: { title: 'month' } },
                legend: false,
                scale: { color: { type: 'sequential', palette: 'gnBu' } },
              },
              {
                type: 'interval',
                theme: 'classicDark',
                paddingBottom: small ? 10 : 50,
                transform: [{ type: 'groupY', x: 'max' }],
                encode: { y: (d: any) => d.date.getUTCMonth() + 1, x: 'temp_max', color: '#4ea1ff' },
                coordinate: { transform: [{ type: 'transpose' }] },
                axis: { x: false, y: false },
              },
            ],
          },
        ],
      });
      await chart.render();
    },
    { height: 520 },
  );

export default mount;
