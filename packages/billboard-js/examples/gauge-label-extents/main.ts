// gauge.label.extents: custom text for the two ends of the arc
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: gauge(), columns: [['fuel', 55]] },
      gauge: {
        label: {
          // (value, isMax): the end value and which end it is.
          extents: (value: number, isMax: boolean) => (isMax ? 'FULL' : 'EMPTY'),
          format: (value: number) => `${value} L`,
        },
      },
      legend: { show: false },
    }),
  );

  stage.every(2000, (i) => chart.load({ columns: [['fuel', randInts(1, 5, 95, i + 2)[0]!]] }));
  stage.say(stage.preview ? 'gauge.label.extents: (value, isMax)' : 'label.extents writes EMPTY and FULL in place of 0 and 100; label.format sets the centre text.');
});
