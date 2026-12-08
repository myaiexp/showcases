// Point type: square points instead of circles
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['a', ...walk(9, 60, 8, 1)], ['b', ...walk(9, 35, 8, 2)]], type: line() },
      point: { type: 'rectangle', r: 4 },
      legend: { show: !stage.preview },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['a', ...walk(9, 60, 8, 10 + i)]] }));
  stage.say("point.type: 'rectangle'");
});
