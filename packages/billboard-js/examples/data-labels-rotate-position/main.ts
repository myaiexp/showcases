// data.labels.rotate and data.labels.position
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: [['orders', ...randInts(10, 30, 100, 1)]],
        // Text turned 90 degrees, then nudged 14 px up and 4 px right.
        labels: { rotate: 90, position: { orders: { x: 4, y: -14 } } },
      },
      bar: { width: { ratio: 0.5 } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['orders', ...randInts(10, 30, 100, i + 2)]] }));
  stage.say(stage.preview ? 'labels: { rotate: 90, position: { orders: { x: 4, y: -14 } } }' : 'labels.rotate: 90 stands the numbers up; labels.position moves them relative to where they would be.');
});
