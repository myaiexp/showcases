// scatter.zerobased: whether the axes must include 0
import bb, { scatter } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (zerobased: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `zerobased: ${zerobased}` },
        data: { type: scatter(), columns: [['pts', ...randInts(12, 60, 90, 1)]] },
        scatter: { zerobased },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['pts', ...randInts(12, 60, 90, i + 2)]] });
  });
  stage.say(stage.preview ? 'scatter.zerobased: false | true' : 'Left: the axis fits the points (60 to 90). Right: scatter.zerobased keeps 0 on the y axis.');
});
