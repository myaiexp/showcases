// data.rows: the first row names the series, each row after it is one x position
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const table = (seed: number): (string | number)[][] => {
    const a = randInts(6, 30, 200, seed);
    const b = randInts(6, 10, 120, seed + 50);
    return [['north', 'south'], ...a.map((v, i) => [v, b[i]!])];
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: line(), rows: table(1) },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2200, (i) => {
    chart.load({ rows: table(i + 2) });
  });
  stage.say(stage.preview ? "rows: [['north','south'], [30, 50], …]" : "data.rows: the first row holds the names, then one row per x position, like a spreadsheet.");
});
