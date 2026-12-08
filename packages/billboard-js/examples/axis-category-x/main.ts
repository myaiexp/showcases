// Category x axis: axis.x.type 'category' puts the names from data.x under the bars
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'team',
        columns: [
          ['team', 'Ada', 'Bo', 'Cy', 'Di', 'Ed', 'Flo'],
          ['wins', ...randInts(6, 3, 18, 4)],
        ],
        type: bar(),
      },
      axis: { x: { type: 'category' } },
      legend: { show: false },
    }),
  );
  stage.every(2200, (i) => chart.load({ columns: [['wins', ...randInts(6, 3, 18, 20 + i)]] }));
  stage.say("axis.x.type: 'category' labels each bar with its name");
});
