// radar.level: ring count and ring text
import bb, { radar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const skills = (seed: number): (string | number)[][] => [
    ['x', 'speed', 'power', 'range', 'armor', 'luck', 'magic'],
    ['hero', ...randInts(6, 20, 100, seed)],
    ['rival', ...randInts(6, 20, 100, seed + 40)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { x: 'x', type: radar(), columns: skills(1) },
      radar: {
        axis: { max: 100 },
        level: { depth: 5, text: { format: (x: string) => `${x}%` } },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: skills(i + 2) }));
  stage.say(stage.preview ? 'radar.level: { depth: 5, text.format }' : 'radar.level.depth: 5 draws five rings; level.text.format adds a % sign to each ring value.');
});
