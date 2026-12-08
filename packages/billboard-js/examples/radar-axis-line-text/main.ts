// radar.axis.line.show / radar.axis.text.show
import bb, { radar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const skills = (seed: number): (string | number)[][] => [
    ['x', 'A', 'B', 'C', 'D', 'E'],
    ['hero', ...randInts(5, 20, 100, seed)],
  ];
  const make = (text: string, axis: { line: { show: boolean }; text: { show: boolean } }) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { x: 'x', type: radar(), columns: skills(1) },
        radar: { axis, level: { text: { show: false } } },
        legend: { show: false },
      }),
    );
  const charts = [
    make('line.show: false', { line: { show: false }, text: { show: true } }),
    make('text.show: false', { line: { show: true }, text: { show: false } }),
  ];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: skills(i + 2) });
  });
  stage.say(stage.preview ? 'axis.line.show | axis.text.show' : 'Left: the spokes are hidden, the category names stay. Right: the spokes stay, the names are hidden.');
});
