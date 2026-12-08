// data.labels.format: a formatter per series
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['revenue', ...randInts(5, 20, 90, seed)],
    ['margin', ...randInts(5, 5, 40, seed + 9)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: sets(1),
        labels: {
          format: {
            revenue: (v: number) => v + 'k',
            margin: (v: number) => v + '%',
          },
        },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'labels.format: { revenue: fn, margin: fn }' : 'data.labels.format with one function per series: revenue reads …k, margin reads …%.');
});
