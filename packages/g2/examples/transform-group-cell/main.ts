// Daily Seattle temperatures as a month-by-day grid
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
      const weather = await csv('seattle-weather.csv');

      chart.options({
        type: 'cell',
        data: weather,
        encode: { x: (d: any) => d.date.getUTCDate(), y: (d: any) => d.date.getUTCMonth(), color: 'temp_max' },
        transform: [{ type: 'group', color: 'max' }],
        scale: { color: { palette: 'rainbow' }, y: { type: 'band' } },
        style: { inset: 1 },
        axis: { y: { labelFormatter: (d: number) => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d] ?? '' } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
