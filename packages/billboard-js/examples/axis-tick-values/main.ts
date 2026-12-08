// Tick values and count: x ticks at powers of two, y ticks counted instead of nice
import bb, { spline } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const xs = Array.from({ length: 33 }, (_, i) => i);
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { x: 'x', columns: [['x', ...xs], ['sqrt', ...xs.map((x) => Math.round(Math.sqrt(x) * 10))]], type: spline() },
      axis: {
        x: { tick: { values: [0, 1, 2, 4, 8, 16, 32] } },
        y: { min: 0, padding: { bottom: 0 }, tick: { count: 4, format: (v: number) => String(Math.round(v)) } },
      },
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['sqrt', ...xs.map((x) => Math.round(Math.sqrt(x) * (8 + 4 * Math.sin(i))))]] }));
  stage.say('x.tick.values [0, 1, 2, 4, 8, 16, 32], y.tick.count 4');
});
