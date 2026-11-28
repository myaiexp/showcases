// Area range band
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
      const days = (await csv('seattle-weather.csv')).filter((d) => String(d.date.toISOString?.() ?? d.date).startsWith('2013-0')).slice(0, 90);
      chart.options({
        type: 'view',
        data: days.map((d) => ({ date: new Date(d.date), lo: d.temp_min, hi: d.temp_max, mid: (d.temp_min + d.temp_max) / 2 })),
        axis: { x: { title: false }, y: { title: 'temperature (C)' } },
        children: [
          { type: 'area', encode: { x: 'date', y: 'hi', y1: 'lo' }, scale: { x: { type: 'time' } }, style: { fill: '#5b8ff9', fillOpacity: 0.35 } },
          { type: 'line', encode: { x: 'date', y: 'mid' }, style: { stroke: '#5cc8ff', lineWidth: 2 } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
