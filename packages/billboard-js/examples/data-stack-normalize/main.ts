// data.stack.normalize: stacks scaled to 0..100%
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['web', ...randInts(5, 10, 80, seed)],
    ['app', ...randInts(5, 10, 80, seed + 9)],
    ['api', ...randInts(5, 10, 80, seed + 18)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: sets(1),
        groups: [['web', 'app', 'api']],
        stack: { normalize: true },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'data.stack.normalize: true' : 'Every column sums to 100%: data.stack.normalize rescales the stacks to shares of their total.');
});
