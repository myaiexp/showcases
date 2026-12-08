// bar.indices.removeNull: no empty slot for a missing bar
import bb, { bar } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (removeNull: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `removeNull: ${removeNull}` },
        data: {
          type: bar(),
          columns: [
            ['a', 60, null, 80, null],
            ['b', 40, 70, null, null],
            ['c', 50, 30, 90, 20],
          ],
        },
        bar: { indices: { removeNull } },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    const flip = i % 2 === 0;
    for (const c of charts) {
      c.load({ columns: [['c', ...(flip ? [50, 30, 90, 20] : [20, 80, 40, 70])]] });
    }
  });
  stage.say(stage.preview ? 'bar.indices.removeNull: false | true' : 'Left: a missing value leaves its slot empty. Right: removeNull closes the slot and the group re-centres.');
});
