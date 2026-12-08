// treemap.tile: dice (columns) against slice (rows)
import bb, { treemap } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const names = ['rent', 'food', 'travel', 'fun', 'health'];
  const sizes = (seed: number): (string | number)[][] => names.map((n, i) => [n, randInts(1, 10, 100, seed + i)[0]!]);
  const make = (tile: 'dice' | 'slice') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: tile },
        data: { type: treemap(), labels: true, columns: sizes(1) },
        treemap: { tile },
        legend: { show: false },
      }),
    );
  const charts = [make('dice'), make('slice')];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: sizes(i * 7 + 2) });
  });
  stage.say(stage.preview ? 'treemap.tile: dice | slice' : 'dice cuts vertical strips (left), slice cuts horizontal ones (right).');
});
