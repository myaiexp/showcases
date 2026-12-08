// data.groupsZeroAs: where a 0 sits inside a stack
import bb, { area } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (groupsZeroAs: 'positive' | 'zero') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: groupsZeroAs },
        data: {
          type: area(),
          columns: [
            ['a', 30, 0, 40, 10, 35],
            ['b', 20, 30, 0, 25, 15],
          ],
          groups: [['a', 'b']],
          groupsZeroAs,
        },
        legend: { show: false },
      }),
    );
  const charts = [make('positive'), make('zero')];

  stage.every(2400, (i) => {
    const flip = i % 2 === 0;
    for (const c of charts) {
      c.load({ columns: [['a', ...(flip ? [30, 0, 40, 10, 35] : [0, 25, 10, 0, 30])]] });
    }
  });
  stage.say(stage.preview ? "groupsZeroAs: 'positive' | 'zero'" : "Series a drops to 0 inside a stack. 'positive' leaves its edge on top of the stack, 'zero' pulls it to the axis line.");
});
