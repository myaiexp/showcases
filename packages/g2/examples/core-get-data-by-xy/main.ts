// Moving over the chart reports the data under the pointer
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { createLog } from '../../shared/core-log.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const stocks = (await csv('indices.csv')).filter((d) => d.Date.getUTCDate() < 8);
      const log = createLog(stage, 6);
      chart.options({
        type: 'line',
        data: stocks,
        encode: { x: 'Date', y: 'Close', color: 'Symbol' },
        tooltip: false,
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
      const report = (x: number, y: number) => {
        const found = chart.getDataByXY({ x, y }, { shared: true });
        log.set(`getDataByXY({ x: ${Math.round(x)}, y: ${Math.round(y)} }, { shared: true })\n` + JSON.stringify(found).slice(0, 220));
      };
      const box = chart.getContainer();
      box.addEventListener(
        'pointermove',
        (e) => {
          const r = box.getBoundingClientRect();
          report(e.clientX - r.left, e.clientY - r.top);
        },
        { signal: stage.signal },
      );
      // A card cannot take the pointer: a point sweeps across the plot instead.
      if (stage.preview) stage.every(900, (i) => report(40 + ((i * 37) % 200), 90));
      else report(200, 120);
    },
  );

export default mount;
