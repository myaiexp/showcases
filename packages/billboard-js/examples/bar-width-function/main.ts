// bar.width as a function: (width, targetsNum, maxDataCount) => px
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: [
          ['a', ...randInts(6, 30, 100, 1)],
          ['b', ...randInts(6, 30, 100, 2)],
        ],
      },
      // Half of the room one bar would get if the slots were split evenly.
      bar: { width: (width: number, targetsNum: number, maxDataCount: number) => (width / (targetsNum * maxDataCount)) * 0.5 },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['a', ...randInts(6, 30, 100, i + 3)], ['b', ...randInts(6, 30, 100, i + 30)]] }));
  stage.say(stage.preview ? 'bar.width: (width, targets, count) => px' : 'bar.width as a callback: it gets the chart width, the series count and the point count, and returns a pixel width.');
});
