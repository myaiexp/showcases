// arc.rangeText: values printed around the arc
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: gauge(), columns: [['score', 58]] },
      arc: {
        rangeText: {
          values: [20, 50, 80],
        },
      },
      gauge: { width: 24, label: { show: false } },
      padding: { top: 10 },
      legend: { show: false },
    }),
  );

  stage.every(2000, (i) => chart.load({ columns: [['score', randInts(1, 10, 95, i + 2)[0]!]] }));
  stage.say(stage.preview ? 'arc.rangeText: { values: [20, 50, 80] }' : 'arc.rangeText.values prints 20, 50 and 80 around the arc.');
});
