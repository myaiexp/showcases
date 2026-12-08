// bar.padding: pixels between the bars of a group
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (padding: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `padding: ${padding}` },
        data: {
          type: bar(),
          columns: [
            ['a', ...randInts(4, 30, 100, 1)],
            ['b', ...randInts(4, 30, 100, 2)],
          ],
        },
        bar: { padding },
        legend: { show: false },
      }),
    );
  const charts = [make(0), make(8)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['a', ...randInts(4, 30, 100, i + 3)], ['b', ...randInts(4, 30, 100, i + 30)]] });
  });
  stage.say(stage.preview ? 'bar.padding: 0 | 8' : 'bar.padding puts a gap between the bars of a group: 0 px on the left, 8 px on the right.');
});
