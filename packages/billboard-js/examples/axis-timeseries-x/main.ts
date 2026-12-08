// Timeseries x axis: date strings in data.x, labelled with a strftime-style tick.format
import bb, { line } from 'billboard.js';
import { days, walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const n = 30;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'day',
        columns: [
          ['day', ...days(n, '2026-03-01')],
          ['visits', ...walk(n, 120, 25, 5, 20)],
        ],
        type: line(),
      },
      axis: {
        x: { type: 'timeseries', tick: { format: '%b %d', count: stage.preview ? 3 : 7 } },
      },
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['visits', ...walk(n, 120, 25, 30 + i, 20)]] }));
  stage.say("axis.x.type: 'timeseries', tick.format '%b %d', tick.count 7");
});
