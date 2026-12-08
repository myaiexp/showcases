// arc.cornerRadius: rounded arc corners, shared by pie, donut, gauge and polar
import bb, { donut } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['a', 'b', 'c', 'd'];
  const slices = (seed: number): (string | number)[][] => names.map((n, i) => [n, ...randInts(1, 15, 60, seed + i)]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: donut(), columns: slices(3) },
      arc: { cornerRadius: 10 },
      donut: { width: stage.preview ? 24 : 50, padAngle: 0.06, label: { show: false } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: slices(i * 4 + 7) }));
  stage.say(stage.preview ? 'arc.cornerRadius: 10' : 'arc.cornerRadius: 10 rounds every arc corner by 10 px; padAngle keeps the arcs apart.');
});
