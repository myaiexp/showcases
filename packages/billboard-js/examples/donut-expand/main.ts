// donut.expand: rate and duration of the growth of a focused segment
import bb, { donut } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const ids = ['web', 'mobile', 'api', 'batch'];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: donut(), columns: [['web', 40], ['mobile', 30], ['api', 20], ['batch', 10]] },
      donut: { expand: { rate: 1.1, duration: 500 }, width: 28, label: { show: false } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(1400, (i) => {
    chart.revert();
    chart.focus(ids[i % ids.length]!);
  });
  stage.say(stage.preview ? 'donut.expand: { rate: 1.1, duration: 500 }' : 'chart.focus() steps through the segments; donut.expand makes the focused one grow 10% over half a second.');
});
