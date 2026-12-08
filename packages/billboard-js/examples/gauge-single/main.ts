// gauge: units, ring width and background track
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: gauge(), columns: [['cpu', 63]] },
      gauge: { units: 'percent', width: stage.preview ? 18 : 40, background: '#2a3040' },
      legend: { show: false },
    }),
  );

  stage.every(2000, (i) => chart.load({ columns: [['cpu', randInts(1, 10, 95, i + 2)[0]!]] }));
  stage.say(stage.preview ? 'gauge: { units, width, background }' : 'gauge.units names the value, gauge.width sets the ring thickness, gauge.background colours the empty track.');
});
