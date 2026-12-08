// data.regions: dashed stretches of a line, for forecast or estimated values
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [['sales', ...randInts(10, 40, 100, seed)]];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: sets(1),
        // Points 3 to 5 dashed, and everything from point 8 on.
        regions: {
          sales: [{ start: 3, end: 5, style: { dasharray: '5 3' } }, { start: 8 }],
        },
      },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'data.regions: { sales: [{ start, end }] }' : 'data.regions dashes the line from x 3 to 5, and again from x 8 to the end.');
});
