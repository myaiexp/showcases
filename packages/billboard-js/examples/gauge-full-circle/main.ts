// gauge.fullCircle: a gauge drawn as a donut, starting from the top
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: gauge(), columns: [['battery', 72]] },
      gauge: { fullCircle: true, startingAngle: 0, width: stage.preview ? 16 : 32 },
      legend: { show: false },
    }),
  );

  stage.every(2000, (i) => chart.load({ columns: [['battery', randInts(1, 10, 95, i + 2)[0]!]] }));
  stage.say(stage.preview ? 'gauge.fullCircle: true, startingAngle: 0' : 'gauge.fullCircle draws the whole ring; startingAngle: 0 starts it at the top.');
});
