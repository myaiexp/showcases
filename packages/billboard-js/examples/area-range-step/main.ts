// area-step-range: stepped bands, two series
import bb, { areaStepRange } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const band = (seed: number, base: number): [number, number, number][] =>
    randInts(7, base, base + 25, seed).map((mid) => [mid + 8, mid, mid - 8]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: areaStepRange(), columns: [['indoor', ...band(1, 20)], ['outdoor', ...band(2, 70)]] },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['indoor', ...band(i + 3, 20)], ['outdoor', ...band(i + 30, 70)]] }));
  stage.say(stage.preview ? 'area-step-range' : 'area-step-range: the band holds its high and low until the next reading.');
});
