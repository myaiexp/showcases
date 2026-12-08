// Second y axis: traffic in thousands on the left, error rate in percent on the right
import bb, { bar, line } from 'billboard.js';
import { randInts, walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const data = (s: number) => [
    ['requests', ...randInts(8, 4000, 9000, s)],
    ['errors', ...walk(8, 2, 0.8, s, 0.2)],
  ];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: data(3),
        types: { requests: bar(), errors: line() },
        axes: { requests: 'y', errors: 'y2' },
      },
      axis: {
        y2: { show: true, min: 0, tick: { format: (v: number) => `${v.toFixed(1)}%` } },
      },
      legend: { show: !stage.preview },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: data(30 + i) }));
  stage.say("data.axes { errors: 'y2' } with axis.y2.show: true");
});
