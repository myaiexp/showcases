// funnel.rotated: stages from left to right
import bb, { funnel } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const stages = (k: number): (string | number)[][] => [
    ['visits', Math.round(1000 * k)],
    ['signups', Math.round(640 * k)],
    ['trials', Math.round(380 * k)],
    ['paid', Math.round(150 * k)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: funnel(), labels: true, columns: stages(1) },
      funnel: { rotated: true },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: stages(1 + (i % 3) * 0.25) }));
  stage.say(stage.preview ? 'funnel.rotated: true' : 'funnel.rotated puts the widest stage on the left and the narrowest on the right.');
});
