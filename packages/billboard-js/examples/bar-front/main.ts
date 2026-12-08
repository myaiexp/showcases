// bar.front: bars drawn over the line series instead of under them
import bb, { bar, line } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (front: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `front: ${front}` },
        data: {
          columns: [
            ['sales', 90, 60, 100, 70, 85],
            ['avg', 80, 80, 80, 80, 80],
          ],
          types: { sales: bar(), avg: line() },
        },
        bar: { front },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    const v = i % 2 ? [90, 60, 100, 70, 85] : [60, 95, 75, 100, 65];
    for (const c of charts) c.load({ columns: [['sales', ...v]] });
  });
  stage.say(stage.preview ? 'bar.front: false | true' : 'Left: the average line is drawn over the bars. Right: bar.front brings the bars to the front.');
});
