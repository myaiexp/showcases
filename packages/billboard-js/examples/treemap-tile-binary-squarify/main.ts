// treemap.tile: two packing algorithms on the same data
import bb, { treemap } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const names = ['rent', 'food', 'travel', 'fun', 'health', 'tools', 'misc'];
  const sizes = (seed: number): (string | number)[][] => names.map((n, i) => [n, randInts(1, 10, 100, seed + i)[0]!]);
  const make = (tile: 'binary' | 'squarify') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: tile },
        data: { type: treemap(), labels: true, columns: sizes(1) },
        treemap: { tile },
        legend: { show: false },
      }),
    );
  const charts = [make('binary'), make('squarify')];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: sizes(i * 7 + 2) });
  });
  stage.say(stage.preview ? 'treemap.tile: binary | squarify' : 'The same values packed two ways: binary (left) and squarify (right).');
});
