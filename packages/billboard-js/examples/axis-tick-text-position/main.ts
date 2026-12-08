// Tick text position: first and last labels kept inside, y labels nudged right
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['sales', ...randInts(10, 20, 90, 12)]], type: bar() },
      axis: {
        x: { tick: { text: { inner: true, position: { x: 0, y: 4 } } } },
        y: { tick: { text: { position: { x: 12, y: -4 } } } },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['sales', ...randInts(10, 20, 90, 40 + i)]] }));
  stage.say('x.tick.text.inner: true; text.position offsets the labels');
});
