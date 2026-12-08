// data.labels.centered: labels in the middle of stacked bars
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['a', ...randInts(5, 20, 60, seed)],
    ['b', ...randInts(5, 20, 60, seed + 9)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: sets(1),
        groups: [['a', 'b']],
        labels: { centered: true, colors: '#ffffff' },
      },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'data.labels.centered: true' : 'Each value is written in the middle of its segment of the stack.');
});
