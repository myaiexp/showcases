// arc.needle: a needle over the gauge, with the needle value in the title
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: gauge(), columns: [['speed', 40]] },
      arc: { needle: { show: true, color: '#ffb454', length: 85, bottom: { width: 10 } } },
      gauge: { title: 'Needle: {=NEEDLE_VALUE}', width: 22, label: { show: false } },
      legend: { show: false },
    }),
  );

  stage.every(2000, (i) => chart.load({ columns: [['speed', randInts(1, 10, 95, i + 2)[0]!]] }));
  stage.say(stage.preview ? 'arc.needle: { show, color, length }' : 'arc.needle.show adds a needle; {=NEEDLE_VALUE} in gauge.title prints where it points.');
});
