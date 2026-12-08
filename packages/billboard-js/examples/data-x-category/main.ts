// data.x: one column of strings supplies the category labels
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'day',
        type: bar(),
        columns: [
          ['day', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          ['sales', ...randInts(5, 30, 100, 1)],
        ],
      },
      axis: { x: { type: 'category' } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['sales', ...randInts(5, 30, 100, i + 2)]] }));
  stage.say(stage.preview ? "data.x: 'day' + axis.x.type: 'category'" : "data.x: 'day' marks the day column as x; axis.x.type: 'category' prints its strings as ticks.");
});
