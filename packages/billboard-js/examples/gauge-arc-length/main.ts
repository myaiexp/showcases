// gauge.arcLength: the share of the circle used; negative runs the other way
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (arcLength: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `arcLength: ${arcLength}` },
        data: { type: gauge(), columns: [['speed', 60]] },
        gauge: { fullCircle: true, startingAngle: 0, arcLength, label: { show: !stage.preview } },
        legend: { show: false },
      }),
    );
  const charts = [make(75), make(-75)];

  stage.every(2000, (i) => {
    for (const c of charts) c.load({ columns: [['speed', randInts(1, 20, 95, i + 2)[0]!]] });
  });
  stage.say(stage.preview ? 'gauge.arcLength: 75 | -75' : 'arcLength 75 covers three quarters of the circle clockwise; -75 covers them counterclockwise.');
});
