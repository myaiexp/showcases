// treemap.label.threshold: labels only for tiles above a share of the total
import bb, { treemap } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (threshold: number) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `threshold: ${threshold}` },
        data: {
          type: treemap(),
          labels: true,
          columns: [['a', 50], ['b', 30], ['c', 20], ['d', 10], ['e', 6], ['f', 4], ['g', 2]],
        },
        treemap: { label: { threshold } },
        legend: { show: false },
      }),
    );
  const charts = [make(0), make(0.1)];

  stage.every(2200, (i) => {
    for (const c of charts) c.focus(['a', 'b', 'c', 'd'][i % 4]!);
  });
  stage.say(stage.preview ? 'treemap.label.threshold: 0 | 0.1' : 'Left: every tile is labelled. Right: treemap.label.threshold 0.1 drops the labels of tiles under 10%.');
});
