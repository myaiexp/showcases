// radar.size.ratio: how much of the chart area the web uses
import bb, { radar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const skills = (seed: number): (string | number)[][] => [
    ['x', 'A', 'B', 'C', 'D', 'E'],
    ['hero', ...randInts(5, 30, 100, seed)],
  ];
  const make = (ratio: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `ratio: ${ratio}` },
        data: { x: 'x', type: radar(), columns: skills(1) },
        radar: { size: { ratio }, level: { text: { show: false } } },
        legend: { show: false },
      }),
    );
  const charts = [make(0.5), make(0.87)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: skills(i + 2) });
  });
  stage.say(stage.preview ? 'radar.size.ratio: 0.5 | 0.87' : 'The same chart at 0.5 (left) and the default 0.87 (right) of the available area.');
});
