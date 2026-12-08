// pie.label.line: labels outside the pie, joined to their slice by a line
import bb, { pie } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['apples', 'pears', 'plums', 'figs'];
  const slices = (seed: number): (string | number)[][] => names.map((n, i) => [n, ...randInts(1, 15, 60, seed + i)]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: pie(), columns: slices(2) },
      pie: {
        label: {
          line: {
            distance: 12,
            // The text at the end of the connector: here just the share.
            text: (value: number, ratio: number) => `${Math.round(ratio * 100)}%`,
          },
        },
      },
      padding: { left: 20, right: 20 },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: slices(i * 4 + 6) }));
  stage.say(stage.preview ? 'pie.label.line: { distance, text }' : 'pie.label.line draws labels outside with connector lines; distance sets the horizontal run, text formats the label.');
});
