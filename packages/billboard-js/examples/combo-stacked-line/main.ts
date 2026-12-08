// data.groups: two stacked bar series and a separate line
import bb, { bar, line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['online', ...randInts(6, 20, 60, seed)],
    ['store', ...randInts(6, 10, 50, seed + 9)],
    ['target', ...randInts(6, 60, 100, seed + 18)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: sets(1),
        types: { online: bar(), store: bar(), target: line() },
        groups: [['online', 'store']],
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? "groups: [['online', 'store']] + line" : 'online and store are grouped, so their bars stack; target is a line and stays on its own.');
});
