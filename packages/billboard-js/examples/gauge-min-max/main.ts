// gauge.min / gauge.max: the range the arc represents
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: gauge(), columns: [['temperature', -12]] },
      gauge: { min: -40, max: 40, units: '°C' },
      legend: { show: false },
    }),
  );

  stage.every(2000, (i) => chart.load({ columns: [['temperature', randInts(1, -35, 35, i + 2)[0]!]] }));
  stage.say(stage.preview ? 'gauge.min: -40, gauge.max: 40' : 'The arc spans -40 to 40, so a value of 0 sits at the top.');
});
