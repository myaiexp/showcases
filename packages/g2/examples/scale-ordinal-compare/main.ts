// Series in a multi-line chart given colors from an ordinal scale sorted by a compare function, so the color order follows the sort rather than the data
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
      const stocks = await csv('stocks.csv'); // date is text such as 'Jan 1 2000'
      const draw = (reverse: boolean) => {
        chart.options({
          type: 'line',
          data: stocks,
          encode: { x: (d: any) => new Date(d.date), y: 'price', color: 'symbol' },
          scale: { color: { type: 'ordinal', compare: (a: string, b: string) => (reverse ? b.localeCompare(a) : a.localeCompare(b)) } },
          style: { lineWidth: 1.5 },
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'reverse order', false, (v) => void draw(v));
      await draw(false);
      if (stage.preview) stage.every(1500, (i) => draw(i % 2 === 1));
    },
  );

export default mount;
