// bar.overlap: series drawn on the same slot instead of side by side
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (overlap: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `overlap: ${overlap}` },
        data: {
          type: bar(),
          columns: [
            ['actual', ...randInts(4, 30, 100, 1)],
            ['target', ...randInts(4, 60, 100, 2)],
          ],
        },
        bar: { overlap },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['actual', ...randInts(4, 30, 100, i + 3)], ['target', ...randInts(4, 60, 100, i + 30)]] });
  });
  stage.say(stage.preview ? 'bar.overlap: false | true' : 'Left: the default puts bars side by side. Right: bar.overlap stacks them in place, so a target can sit behind the actual.');
});
