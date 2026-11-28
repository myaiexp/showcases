// K-line (candlestick) chart
import { Chart } from '@antv/g2';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(11);
      let price = 8;
      const data = Array.from({ length: stage.preview ? 40 : 60 }, (_, i) => {
        const start = price;
        const end = Math.max(2, start + (rng() - 0.48) * 0.7);
        price = end;
        const day = new Date(Date.UTC(2015, 8, 1) + i * 864e5);
        return {
          time: day.toISOString().slice(0, 10),
          start: +start.toFixed(2),
          end: +end.toFixed(2),
          max: +(Math.max(start, end) + rng() * 0.3).toFixed(2),
          min: +(Math.min(start, end) - rng() * 0.3).toFixed(2),
        };
      });
      const tip = { title: 'time', items: [{ field: 'start', name: 'Open' }, { field: 'end', name: 'Close' }, { field: 'min', name: 'Low' }, { field: 'max', name: 'High' }] };
      chart.options({
        type: 'view',
        data,
        encode: { x: 'time', color: (d: any) => (d.start > d.end ? 'Down' : d.start === d.end ? 'Unchanged' : 'Up') },
        scale: {
          x: { compare: (a: string, b: string) => new Date(a).getTime() - new Date(b).getTime() },
          color: { domain: ['Down', 'Unchanged', 'Up'], range: ['#4daf4a', '#999999', '#e41a1c'] },
        },
        axis: { x: { labelAutoRotate: false, labelFilter: (_d: unknown, i: number) => i % 10 === 0 }, y: { title: 'Price' } },
        legend: stage.preview ? false : undefined,
        children: [
          { type: 'link', encode: { y: ['min', 'max'] }, tooltip: tip },
          { type: 'interval', encode: { y: ['start', 'end'] }, style: { fillOpacity: 1 }, tooltip: tip },
        ],
      });
      await chart.render();
    },
  );

export default mount;
