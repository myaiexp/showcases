// spline.interpolation.type: catmull-rom against linear
import bb, { spline } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  const make = (type: 'catmull-rom' | 'linear') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: type },
        data: { type: spline(), columns: [['v', 20, 70, 35, 90, 45, 60, 25]] },
        spline: { interpolation: { type } },
        legend: { show: false },
      }),
    );
  const charts = [make('catmull-rom'), make('linear')];

  stage.every(2400, (i) => {
    const v = i % 2 ? [20, 70, 35, 90, 45, 60, 25] : [80, 30, 65, 20, 70, 35, 55];
    for (const c of charts) c.load({ columns: [['v', ...v]] });
  });
  stage.say(stage.preview ? 'interpolation.type: catmull-rom | linear' : 'catmull-rom curves through the points; linear draws straight segments, as a line chart does.');
});
