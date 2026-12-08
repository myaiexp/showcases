// bubble.maxR: radius of the biggest bubble; values are [y, z]
import bb, { bubble } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const points = (seed: number): { y: number; z: number }[] => {
    const y = randInts(6, 20, 80, seed);
    const z = randInts(6, 10, 80, seed + 9);
    return y.map((v, i) => ({ y: v, z: z[i]! }));
  };
  const make = (maxR: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `maxR: ${maxR}` },
        data: { type: bubble(), columns: [['orders', ...points(1)]] },
        bubble: { maxR },
        legend: { show: false },
      }),
    );
  const charts = [make(10), make(24)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['orders', ...points(i + 2)]] });
  });
  stage.say(stage.preview ? 'bubble.maxR: 10 | 24' : 'Each value is { y, z }. bubble.maxR sets the pixel radius of the largest z: 10 on the left, 24 on the right.');
});
