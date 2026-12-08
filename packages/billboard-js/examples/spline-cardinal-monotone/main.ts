// spline.interpolation.type: the curve through the same points
import bb, { spline } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  const make = (type: 'cardinal' | 'monotone-x') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: type },
        data: { type: spline(), columns: [['v', 10, 10, 80, 80, 20, 70, 70]] },
        spline: { interpolation: { type } },
        legend: { show: false },
      }),
    );
  const charts = [make('cardinal'), make('monotone-x')];

  stage.every(2400, (i) => {
    const flip = i % 2 ? [10, 10, 80, 80, 20, 70, 70] : [70, 20, 20, 90, 90, 30, 30];
    for (const c of charts) c.load({ columns: [['v', ...flip]] });
  });
  stage.say(stage.preview ? 'interpolation.type: cardinal | monotone-x' : "cardinal overshoots after a jump; monotone-x stays between neighbouring values.");
});
