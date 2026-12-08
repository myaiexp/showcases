// bubble.zerobased: whether the axes must include 0
import bb, { bubble } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const points = (seed: number): { y: number; z: number }[] => {
    const y = randInts(5, 60, 90, seed);
    const z = randInts(5, 10, 80, seed + 9);
    return y.map((v, i) => ({ y: v, z: z[i]! }));
  };
  const make = (zerobased: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `zerobased: ${zerobased}` },
        data: { type: bubble(), columns: [['sites', ...points(1)]] },
        bubble: { zerobased, maxR: 18 },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['sites', ...points(i + 2)]] });
  });
  stage.say(stage.preview ? 'bubble.zerobased: false | true' : 'Left: axes fit the bubbles. Right: bubble.zerobased pulls the y axis down to 0.');
});
