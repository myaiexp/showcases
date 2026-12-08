// area-spline-range: a smoothed band, values as { high, mid, low } objects
import bb, { areaSplineRange } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const band = (seed: number): { high: number; mid: number; low: number }[] =>
    randInts(8, 30, 80, seed).map((mid, i) => ({ high: mid + 8 + i * 2, mid, low: mid - 8 - i }));

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: areaSplineRange(), columns: [['temp', ...band(5)]] },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['temp', ...band(i + 6)]] }));
  stage.say(stage.preview ? 'area-spline-range: { high, mid, low }' : 'area-spline-range with object values: { high, mid, low }. The band widens along the x axis here.');
});
