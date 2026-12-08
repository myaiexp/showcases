// Legend tile: big circular swatches instead of small rectangles
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['apples', ...randInts(5, 10, 50, 1)],
          ['pears', ...randInts(5, 10, 50, 2)],
          ['plums', ...randInts(5, 10, 50, 3)],
        ],
        type: bar(),
      },
      legend: { item: { tile: { type: 'circle', r: 7 } } },
    }),
  );
  stage.select<'circle' | 'rectangle'>('tile type', {
    options: [
      { value: 'circle', label: 'circle' },
      { value: 'rectangle', label: 'rectangle' },
    ],
    value: 'circle',
    onChange: (t) => {
      chart.config('legend.item.tile.type', t, true);
      stage.say(`legend.item.tile.type: '${t}'`);
    },
  });
  stage.every(2400, (i) =>
    chart.load({ columns: [['apples', ...randInts(5, 10, 50, 30 + i)], ['plums', ...randInts(5, 10, 50, 60 + i)]] }),
  );
  stage.say("legend.item.tile: { type: 'circle', r: 7 }");
});
