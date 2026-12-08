// pie.label.ratio: label distance from the centre, as a share of the radius
import bb, { pie } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (ratio: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `ratio: ${ratio}` },
        data: { type: pie(), columns: [['a', 40], ['b', 30], ['c', 20], ['d', 10]] },
        pie: { label: { ratio } },
        legend: { show: false },
      }),
    );
  const charts = [make(0.55), make(0.95)];

  stage.every(2000, (i) => {
    for (const c of charts) c.focus(['a', 'b', 'c', 'd'][i % 4]!);
  });
  stage.say(stage.preview ? 'pie.label.ratio: 0.55 | 0.95' : 'Labels at 0.55 of the radius (left) and at 0.95, near the rim (right).');
});
