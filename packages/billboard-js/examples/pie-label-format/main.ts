// pie.label.format: (value, ratio, id) => text
import bb, { pie } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['apples', 'pears', 'plums', 'figs'];
  const slices = (seed: number): (string | number)[][] => names.map((n, i) => [n, ...randInts(1, 15, 60, seed + i)]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: pie(), columns: slices(1) },
      pie: { label: { format: (value: number, ratio: number, id: string) => `${id}\n${Math.round(ratio * 100)}%` } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: slices(i * 4 + 5) }));
  stage.say(stage.preview ? 'pie.label.format: (value, ratio, id)' : 'pie.label.format returns the slice text: here the id and the share as a percentage, on two lines.');
});
