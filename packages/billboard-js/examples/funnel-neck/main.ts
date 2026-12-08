// funnel.neck: the width and height of the straight bottom part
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
  const make = (text: string, neck: { width: number | { ratio: number }; height: number | { ratio: number } }) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { type: funnel(), labels: true, columns: stages(1) },
        funnel: { neck },
        legend: { show: false },
      }),
    );
  const charts = [make('neck 0', { width: 0, height: 0 }), make('neck 0.4 x 0.3', { width: { ratio: 0.4 }, height: { ratio: 0.3 } })];

  stage.every(2400, (i) => {
    const k = 1 + (i % 3) * 0.25;
    for (const c of charts) c.load({ columns: stages(k) });
  });
  stage.say(stage.preview ? 'funnel.neck: { width, height }' : 'Left: the default funnel comes to a point. Right: neck.width and neck.height as ratios give it a straight neck.');
});
