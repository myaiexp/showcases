// pie.expand: how a focused slice grows
import bb, { pie } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const ids = ['apples', 'pears', 'plums', 'figs'];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: pie(), columns: [['apples', 40], ['pears', 30], ['plums', 20], ['figs', 10]] },
      pie: { expand: { rate: 1.08, duration: 600 } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(1400, (i) => {
    chart.revert();
    chart.focus(ids[i % ids.length]!);
  });
  stage.say(stage.preview ? 'pie.expand: { rate: 1.08, duration: 600 }' : 'Each slice in turn is focused with chart.focus(); pie.expand makes it grow by 8% over 600 ms.');
});
