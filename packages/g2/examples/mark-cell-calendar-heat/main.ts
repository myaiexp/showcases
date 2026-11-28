// Cell heat grid
import { Chart } from '@antv/g2';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rows = (await csv('seattle-weather.csv')).map((d) => {
        const t = new Date(d.date);
        return { year: String(t.getUTCFullYear()), month: t.getUTCMonth() + 1, temp: d.temp_max };
      });
      chart.options({
        type: 'cell',
        data: rows,
        encode: { x: 'month', y: 'year', color: 'temp' },
        transform: [{ type: 'group', color: 'max' }],
        scale: { color: { type: 'sequential', palette: 'inferno' } },
        style: { inset: 1 },
        axis: { x: { title: 'month' }, y: { title: false } },
        legend: stage.preview ? false : { color: { title: 'max temp (C)' } },
      });
      await chart.render();
    },
  );

export default mount;
