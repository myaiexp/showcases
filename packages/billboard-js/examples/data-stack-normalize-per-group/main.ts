// data.stack.normalize: { perGroup: true }: each group to 100%, others untouched
import bb, { bar, line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['web', ...randInts(5, 10, 80, seed)],
    ['app', ...randInts(5, 10, 80, seed + 9)],
    ['revenue', ...randInts(5, 200, 900, seed + 18)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: sets(1),
        types: { web: bar(), app: bar(), revenue: line() },
        groups: [['web', 'app']],
        stack: { normalize: { perGroup: true } },
        // revenue is in no group, so it keeps its own scale on y2.
        axes: { revenue: 'y2' },
      },
      axis: { y2: { show: true } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'normalize: { perGroup: true } + y2' : 'web and app are normalised to 100% as a group; revenue is in no group, so it stays in real units on y2.');
});
