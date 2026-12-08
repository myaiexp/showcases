// bubble.maxR as a function of the point
import bb, { bubble } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const points = (seed: number): { y: number; z: number }[] => {
    const y = randInts(7, 20, 80, seed);
    const z = randInts(7, 10, 80, seed + 9);
    return y.map((v, i) => ({ y: v, z: z[i]! }));
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: bubble(), columns: [['orders', ...points(3)]] },
      // The point looks like { x, value: { y, z }, id, index }; the cap grows with z.
      bubble: { maxR: (d) => 8 + (d as { value: { z: number } }).value.z / 5 },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['orders', ...points(i + 4)]] }));
  stage.say(stage.preview ? 'bubble.maxR: (d) => 8 + d.value.z / 5' : 'bubble.maxR as a callback: here the radius cap grows with each point z value.');
});
