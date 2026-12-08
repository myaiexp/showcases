// line.step.type: where the riser sits between two points
import bb, { step } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane(), stage.pane()];
  const make = (type: 'step' | 'step-before' | 'step-after') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: type },
        data: { type: step(), columns: [['level', ...randInts(6, 10, 90, 4)]] },
        line: { step: { type } },
        axis: { y: { show: false, min: 0, max: 100, padding: 0 } },
        legend: { show: false },
      }),
    );
  const charts = [make('step'), make('step-before'), make('step-after')];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['level', ...randInts(6, 10, 90, i + 5)]] });
  });
  stage.say(stage.preview ? 'line.step.type: step / before / after' : 'step puts the riser halfway, step-before at the later point, step-after at the earlier one.');
});
