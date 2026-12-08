// bar.zerobased: whether the y axis must include 0
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (zerobased: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `zerobased: ${zerobased}` },
        data: { type: bar(), columns: [['score', ...randInts(6, 82, 96, 1)]] },
        bar: { zerobased },
        legend: { show: false },
      }),
    );
  const charts = [make(true), make(false)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['score', ...randInts(6, 82, 96, i + 2)]] });
  });
  stage.say(stage.preview ? 'bar.zerobased: true | false' : 'Left: the default keeps 0 on the axis. Right: bar.zerobased false zooms in on 82 to 96.');
});
