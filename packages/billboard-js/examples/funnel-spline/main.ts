// funnel.spline: curved edges between stages
import bb, { funnel } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const stages = (k: number): (string | number)[][] => [
    ['visits', Math.round(1000 * k)],
    ['signups', Math.round(640 * k)],
    ['trials', Math.round(380 * k)],
    ['paid', Math.round(150 * k)],
  ];
  const make = (spline: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `spline: ${spline}` },
        data: { type: funnel(), labels: true, columns: stages(1) },
        funnel: { spline },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: stages(1 + (i % 3) * 0.25) });
  });
  stage.say(stage.preview ? 'funnel.spline: false | true' : 'Left: straight edges between stages. Right: funnel.spline true curves them.');
});
