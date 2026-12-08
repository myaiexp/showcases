// radar.direction.clockwise: the order the categories are laid out in
import bb, { radar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const skills = (seed: number): (string | number)[][] => [
    ['x', 'A', 'B', 'C', 'D', 'E'],
    ['hero', ...randInts(5, 20, 100, seed)],
  ];
  const make = (clockwise: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `clockwise: ${clockwise}` },
        data: { x: 'x', type: radar(), columns: skills(1) },
        radar: { direction: { clockwise }, level: { text: { show: false } } },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: skills(i + 2) });
  });
  stage.say(stage.preview ? 'radar.direction.clockwise: false | true' : 'The same five categories: counterclockwise by default (left), clockwise with radar.direction.clockwise (right).');
});
