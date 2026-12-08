// line.point: ['b']: markers on one series only
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: [
          ['a', ...randInts(7, 60, 120, 1)],
          ['b', ...randInts(7, 10, 55, 2)],
        ],
      },
      line: { point: ['b'] },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['a', ...randInts(7, 60, 120, i + 3)], ['b', ...randInts(7, 10, 55, i + 40)]] }));
  stage.say(stage.preview ? "line.point: ['b']" : "line.point: ['b'] draws markers for series b only; a stays a plain line.");
});
