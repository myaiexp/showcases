// treemap.label.format: (value, ratio, id, size) => text
import bb, { treemap } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['rent', 'food', 'travel', 'fun', 'health', 'tools', 'misc'];
  const sizes = (seed: number): (string | number)[][] => names.map((n, i) => [n, randInts(1, 10, 100, seed + i)[0]!]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: treemap(), labels: true, columns: sizes(1) },
      treemap: {
        label: {
          format: (value: number, ratio: number, id: string) => `${id}\n${Math.round(ratio * 100)}%`,
        },
      },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sizes(i * 7 + 2) }));
  stage.say(stage.preview ? 'treemap.label.format: (value, ratio, id)' : 'The tile text is the id and the share, built in treemap.label.format.');
});
