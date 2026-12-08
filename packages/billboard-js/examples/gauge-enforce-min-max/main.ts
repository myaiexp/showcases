// gauge.enforceMinMax: out-of-range values are clipped to the arc
import bb, { gauge } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (enforceMinMax: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `enforceMinMax: ${enforceMinMax}` },
        data: { type: gauge(), columns: [['value', 70]] },
        gauge: { min: 40, max: 100, enforceMinMax, label: { show: !stage.preview } },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  // 70 is inside the range, 20 is under min, 130 is over max.
  const values = [70, 20, 130];
  stage.every(2200, (i) => {
    for (const c of charts) c.load({ columns: [['value', values[i % 3]!]] });
  });
  stage.say(stage.preview ? 'gauge.enforceMinMax: false | true' : 'Range 40 to 100, values 70, 20 and 130 in turn. With enforceMinMax (right) 20 is empty and 130 stops at the end.');
});
