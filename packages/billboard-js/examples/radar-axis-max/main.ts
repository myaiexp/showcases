// radar.axis.max: auto scale against a fixed scale
import bb, { radar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const skills = (seed: number): (string | number)[][] => [
    ['x', 'A', 'B', 'C', 'D', 'E'],
    ['hero', ...randInts(5, 10, 60, seed)],
  ];
  const make = (text: string, max?: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { x: 'x', type: radar(), columns: skills(1) },
        radar: { axis: { max }, level: { depth: 3, text: { show: !stage.preview } } },
        legend: { show: false },
      }),
    );
  const charts = [make('auto'), make('axis.max: 100', 100)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: skills(i + 2) });
  });
  stage.say(stage.preview ? 'radar.axis.max: auto | 100' : 'Left: the axis follows the data, so the shape always fills the chart. Right: radar.axis.max 100 keeps one fixed scale.');
});
