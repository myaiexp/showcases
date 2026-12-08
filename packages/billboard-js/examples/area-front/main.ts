// area.front: whether the fill sits over or behind the line
import bb, { area } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  const make = (front: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `front: ${front}` },
        data: {
          type: area(),
          columns: [
            ['a', ...randInts(7, 40, 100, 1)],
            ['b', ...randInts(7, 20, 80, 2)],
          ],
        },
        area: { front },
        legend: { show: false },
      }),
    );
  const charts = [make(true), make(false)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['a', ...randInts(7, 40, 100, i + 3)], ['b', ...randInts(7, 20, 80, i + 30)]] });
  });
  stage.say(stage.preview ? 'area.front: true | false' : 'With front true (default) the translucent area covers the line; with false the line is drawn on top.');
});
