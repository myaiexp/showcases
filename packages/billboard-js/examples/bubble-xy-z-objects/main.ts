// Bubble values as { y, z } objects
import bb, { bubble } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const points = (seed: number, zMax: number): { y: number; z: number }[] => {
    const y = randInts(6, 20, 90, seed);
    const z = randInts(6, 10, zMax, seed + 9);
    return y.map((v, i) => ({ y: v, z: z[i]! }));
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: bubble(), columns: [['small', ...points(1, 40)], ['large', ...points(2, 90)]] },
      bubble: { maxR: stage.preview ? 16 : 30 },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['small', ...points(i + 3, 40)], ['large', ...points(i + 30, 90)]] }));
  stage.say(stage.preview ? 'values: { y: 40, z: 300 }' : "Each value is { y, z }: y is the height, z the bubble size relative to the biggest z in the chart.");
});
