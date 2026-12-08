// bar.radius.ratio: corner radius as a share of the bar width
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
          ['a', ...randInts(5, 40, 120, 1)],
          ['b', ...randInts(5, 40, 120, 2)],
        ],
      },
      bar: { radius: { ratio: 0.5 } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['a', ...randInts(5, 40, 120, i + 3)], ['b', ...randInts(5, 40, 120, i + 30)]] }));
  stage.say(stage.preview ? 'bar.radius: { ratio: 0.5 }' : 'bar.radius.ratio: 0.5 rounds each bar by half its width, so they end in a half circle.');
});
