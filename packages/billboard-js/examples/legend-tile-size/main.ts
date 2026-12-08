// Legend tile size: 28 by 6 swatches with extra legend padding
import bb, { spline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['ping', ...walk(12, 30, 8, 1)],
          ['load', ...walk(12, 50, 8, 2)],
        ],
        type: spline(),
      },
      legend: { padding: 8, item: { tile: { width: 28, height: 6 } } },
      point: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['ping', ...walk(12, 30, 8, 10 + i)], ['load', ...walk(12, 50, 8, 20 + i)]] }));
  stage.say('legend.item.tile.width: 28, height: 6, legend.padding: 8');
});
