// pie.startingAngle: rotate the first slice's start
import bb, { pie } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (startingAngle: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `startingAngle: ${startingAngle ? 'π/2' : 0}` },
        data: { type: pie(), columns: [['a', 50], ['b', 30], ['c', 20]] },
        pie: { startingAngle },
        legend: { show: false },
      }),
    );
  const charts = [make(0), make(Math.PI / 2)];

  stage.every(2000, (i) => {
    for (const c of charts) c.focus(['a', 'b', 'c'][i % 3]!);
  });
  stage.say(stage.preview ? 'pie.startingAngle: 0 | π/2' : 'Left: the first slice starts at twelve o’clock. Right: startingAngle π/2 starts it a quarter turn on.');
});
