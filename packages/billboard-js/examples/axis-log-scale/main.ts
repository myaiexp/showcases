// Log scale axes: axis.x.type and axis.y.type 'log' for data across orders of magnitude
import bb, { line } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const base = [2, 9, 40, 120, 700, 2500, 9000];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'x',
        columns: [
          ['x', 1, 3, 10, 30, 100, 300, 1000],
          ['growth', ...base],
          ['linear', 10, 30, 100, 300, 1000, 3000, 10000],
        ],
        type: line(),
      },
      axis: {
        x: { type: 'log', min: 1, padding: 0, tick: { values: [1, 10, 100, 1000] } },
        y: { type: 'log', min: 1, max: 10000, padding: 0 },
      },
      legend: { show: !stage.preview },
    }),
  );
  stage.every(2400, (i) =>
    chart.load({ columns: [['growth', ...base.map((v) => Math.round(v * (1 + 0.5 * Math.sin(i + v))))]] }),
  );
  stage.say("axis.x.type and axis.y.type: 'log' (values must be positive)");
});
