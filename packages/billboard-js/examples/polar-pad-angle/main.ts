// polar.padAngle and polar.startingAngle
import bb, { polar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['a', 'b', 'c', 'd', 'e'];
  const wedges = (seed: number): (string | number)[][] => names.map((n, i) => [n, randInts(1, 30, 100, seed + i)[0]!]);

  // The 4.1.5 type definitions leave polar.startingAngle out (the docs and the code have it).
  const polarOptions = {
    padAngle: 0.08,
    startingAngle: Math.PI / 5,
    label: { show: false },
    level: { depth: 3, text: { backgroundColor: '#12151c' } },
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: polar(), columns: wedges(2) },
      polar: polarOptions,
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: wedges(i * 5 + 7) }));
  stage.say(stage.preview ? 'polar: { padAngle: 0.08, startingAngle: π/5 }' : 'polar.padAngle opens a gap between wedges; polar.startingAngle rotates the first wedge by π/5.');
});
