// spline.interpolation.type: a curve through the points, or a curve pulled toward them
import bb, { spline } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  const make = (type: 'natural' | 'basis') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: type },
        data: { type: spline(), columns: [['v', 30, 85, 20, 75, 15, 90, 40]] },
        spline: { interpolation: { type } },
        legend: { show: false },
      }),
    );
  const charts = [make('natural'), make('basis')];

  stage.every(2400, (i) => {
    const v = i % 2 ? [30, 85, 20, 75, 15, 90, 40] : [60, 20, 80, 30, 85, 25, 70];
    for (const c of charts) c.load({ columns: [['v', ...v]] });
  });
  stage.say(stage.preview ? 'interpolation.type: natural | basis' : 'natural goes through every point; basis is a B-spline that stays inside the points.');
});
