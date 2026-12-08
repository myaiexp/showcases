// line.zerobased: whether the y axis must include 0
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  const make = (zerobased: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `zerobased: ${zerobased}` },
        data: { type: line(), columns: [['load', ...randInts(7, 82, 96, 1)]] },
        line: { zerobased },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['load', ...randInts(7, 82, 96, i + 2)]] });
  });
  stage.say(stage.preview ? 'line.zerobased: false | true' : 'Left: the axis hugs the data (82 to 96). Right: line.zerobased keeps 0 on the axis.');
});
