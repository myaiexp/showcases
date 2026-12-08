// polar.level: ring count, outer value and the ring text
import bb, { polar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['north', 'east', 'south', 'west', 'up'];
  const wedges = (seed: number): (string | number)[][] => names.map((n, i) => [n, randInts(1, 20, 100, seed + i)[0]!]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: polar(), columns: wedges(1) },
      polar: {
        label: { show: false },
        level: { depth: 4, max: 100, text: { backgroundColor: '#12151c', format: (x: string) => `${x}%` } },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: wedges(i * 5 + 6) }));
  stage.say(stage.preview ? 'polar.level: { depth: 4, max: 100 }' : 'polar.level.depth draws 4 rings, level.max fixes the outer ring at 100, level.text.format adds the % sign.');
});
