// Brush a time range to zoom into it: brushXFilter on a stock price line
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { button } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('aapl.csv'); // date, close

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark', clip: true }));
    const draw = () => {
      chart.options({
        type: 'view',
        data,
        children: [
          { type: 'area', encode: { x: 'date', y: 'close' }, style: { fill: 'linear-gradient(-90deg, #1783ff00 0%, #1783ff88 100%)' } },
          { type: 'line', encode: { x: 'date', y: 'close' }, style: { lineWidth: 1.5 } },
        ],
        axis: { y: { title: 'close ($)' }, x: { title: false } },
        // Brushing along x re-renders the view with only the brushed dates.
        interaction: { brushXFilter: true },
      });
      return chart.render();
    };
    await draw();

    if (stage.bar) button(stage.bar, 'Reset', () => void draw());
    if (stage.preview) {
      const ranges = [
        [new Date('2009-01-01'), new Date('2012-05-01')],
        [new Date('2011-09-01'), new Date('2012-05-01')],
      ];
      stage.every(1600, (i) => {
        const r = ranges[i % 3];
        if (r) chart.emit('brush:filter', { data: { selection: [r, undefined] } });
        else void draw();
      });
    }
  });

export default mount;
