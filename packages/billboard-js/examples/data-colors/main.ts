// data.colors: a string per series, or a function of the point
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['plan', ...randInts(6, 30, 90, seed)],
    ['actual', ...randInts(6, 30, 90, seed + 9)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: sets(1),
        colors: {
          plan: '#7c8aa5',
          // A function gets the point, so one series can change colour with its value.
          actual: (d) => (((d as { value?: number }).value ?? 0) > 60 ? '#2fc27d' : '#ffb454'),
        },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'colors: { plan: "#7c8aa5", actual: d => … }' : 'plan has a fixed colour; actual is green above 60 and amber below, chosen by a function of each point.');
});
