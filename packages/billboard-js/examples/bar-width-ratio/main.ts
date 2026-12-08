// bar.width.ratio: bar width as a share of the slot between x positions
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (ratio: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `ratio: ${ratio}` },
        data: { type: bar(), columns: [['sales', ...randInts(6, 30, 100, 1)]] },
        bar: { width: { ratio } },
        legend: { show: false },
      }),
    );
  const charts = [make(0.25), make(0.95)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['sales', ...randInts(6, 30, 100, i + 2)]] });
  });
  stage.say(stage.preview ? 'bar.width.ratio: 0.25 | 0.95' : 'bar.width.ratio sets how much of its slot a bar fills: 0.25 on the left, 0.95 on the right.');
});
