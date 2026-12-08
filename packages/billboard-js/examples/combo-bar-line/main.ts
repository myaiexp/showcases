// data.types: bars for volume, a line for the trend, on one axis pair
import bb, { bar, line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['revenue', ...randInts(7, 40, 100, seed)],
    ['cost', ...randInts(7, 20, 70, seed + 9)],
    ['trend', ...randInts(7, 50, 80, seed + 18)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: sets(1), types: { revenue: bar(), cost: bar(), trend: line() } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'types: { revenue: bar(), trend: line() }' : 'Two bar series and a line, set with data.types, drawn on the same axes.');
});
