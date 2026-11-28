// RangeX periods behind a line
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
      const aapl = (await csv('aapl.csv')).map((d) => ({ date: new Date(d.date), close: d.close }));
      const d = (s: string) => new Date(s);
      chart.options({
        type: 'view',
        axis: { x: { title: false }, y: { title: false } },
        children: [
          {
            type: 'rangeX',
            data: [
              { year: [d('2008-01-01'), d('2009-03-01')], name: 'crash' },
              { year: [d('2010-06-01'), d('2011-06-01')], name: 'recovery' },
            ],
            encode: { x: 'year', color: 'name' },
            scale: { color: { independent: true, range: ['#f5655d', '#5ad8a6'] } },
            style: { fillOpacity: 0.3 },
            legend: stage.preview ? false : undefined,
          },
          { type: 'line', data: aapl, encode: { x: 'date', y: 'close', color: '#5cc8ff' }, style: { lineWidth: 1.5 } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
