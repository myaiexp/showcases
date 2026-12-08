// area-line-range: each value is [high, mid, low]
import bb, { areaLineRange } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const band = (seed: number): [number, number, number][] =>
    randInts(8, 30, 80, seed).map((mid) => [mid + 15, mid, mid - 15]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: areaLineRange(), columns: [['temp', ...band(1)]] },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['temp', ...band(i + 2)]] }));
  stage.say(stage.preview ? 'area-line-range: [high, mid, low]' : "type area-line-range: each value is [high, mid, low]; the band is high to low and the line follows mid.");
});
