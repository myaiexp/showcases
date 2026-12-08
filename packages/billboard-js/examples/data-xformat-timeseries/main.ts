// data.xFormat: how the x strings are parsed
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'when',
        xFormat: '%m/%d/%Y',
        type: line(),
        columns: [
          ['when', '03/01/2026', '03/02/2026', '03/03/2026', '03/04/2026', '03/05/2026', '03/06/2026'],
          ['visits', ...randInts(6, 100, 400, 1)],
        ],
      },
      axis: { x: { type: 'timeseries', tick: { format: '%b %d', count: stage.preview ? 2 : 6 } } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['visits', ...randInts(6, 100, 400, i + 2)]] }));
  stage.say(stage.preview ? "data.xFormat: '%m/%d/%Y'" : "The dates are text like '03/01/2026'; data.xFormat '%m/%d/%Y' tells billboard.js how to read them.");
});
