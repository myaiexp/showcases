// data.axes + axis.y2: a series with its own scale on the right
import bb, { bar, spline } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['orders', ...randInts(7, 200, 900, seed)],
    ['conversion', ...randInts(7, 2, 9, seed + 9)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: sets(1),
        types: { orders: bar(), conversion: spline() },
        axes: { orders: 'y', conversion: 'y2' },
      },
      axis: { y2: { show: true, tick: { format: (v: number) => `${v}%` } } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? "axes: { conversion: 'y2' }, y2.show" : 'Orders use the left axis (hundreds); conversion is assigned to y2 and has its own % scale on the right.');
});
