// bar.label.threshold: labels only for bars above 25% of the y range
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: bar(), columns: [['count', ...randInts(8, 4, 100, 1)]], labels: true },
      bar: { label: { threshold: 0.25 } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['count', ...randInts(8, 4, 100, i + 2)]] }));
  stage.say(stage.preview ? 'bar.label.threshold: 0.25' : 'Bars under a quarter of the y range lose their label: bar.label.threshold: 0.25.');
});
