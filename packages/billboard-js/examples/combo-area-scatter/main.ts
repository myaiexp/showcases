// data.types: area for the range, spline for the trend, scatter for raw points
import bb, { area, scatter, spline } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => {
    const trend = [30, 38, 46, 52, 58, 62, 70, 74, 80];
    const noise = randInts(9, -12, 12, seed);
    return [
      ['ceiling', ...trend.map((v) => v + 15)],
      ['trend', ...trend],
      ['readings', ...trend.map((v, i) => v + noise[i]!)],
    ];
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: sets(1), types: { ceiling: area(), trend: spline(), readings: scatter() } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2200, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'types: area() + spline() + scatter()' : 'An area for the ceiling, a spline for the trend and scatter points for noisy readings, in one chart.');
});
