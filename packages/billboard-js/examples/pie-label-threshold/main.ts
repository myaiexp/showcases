// pie.label.threshold: no label for slices under this share of the total
import bb, { pie } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (threshold: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `threshold: ${threshold}` },
        data: {
          type: pie(),
          columns: [['a', 50], ['b', 30], ['c', 12], ['d', 6], ['e', 2]],
        },
        pie: { label: { threshold } },
        legend: { show: false },
      }),
    );
  const charts = [make(0), make(0.1)];

  stage.every(2000, (i) => {
    for (const c of charts) c.focus(['a', 'b', 'c', 'd', 'e'][i % 5]!);
  });
  stage.say(stage.preview ? 'pie.label.threshold: 0 | 0.1' : 'Left: every slice is labelled. Right: pie.label.threshold 0.1 drops labels for slices under 10%.');
});
