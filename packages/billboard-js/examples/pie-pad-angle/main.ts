// pie.padAngle: radians of gap between slices
import bb, { pie } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (padAngle: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `padAngle: ${padAngle}` },
        data: { type: pie(), columns: [['a', 40], ['b', 30], ['c', 20], ['d', 10]] },
        pie: { padAngle, label: { show: false } },
        legend: { show: false },
      }),
    );
  const charts = [make(0), make(0.12)];

  stage.every(2000, (i) => {
    for (const c of charts) c.focus(['a', 'b', 'c', 'd'][i % 4]!);
  });
  stage.say(stage.preview ? 'pie.padAngle: 0 | 0.12' : 'pie.padAngle opens a gap of that many radians between neighbouring slices.');
});
