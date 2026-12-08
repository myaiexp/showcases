// Axis API: widen and narrow the y range, rename the axis
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['v', ...walk(12, 50, 10, 3)]], type: areaSpline() },
      axis: { y: { label: 'units' } },
      legend: { show: false },
    }),
  );
  const states = [
    () => (chart.axis.range({ min: { y: 0 }, max: { y: 100 } }), chart.axis.labels({ y: 'range 0 to 100' })),
    () => (chart.axis.max({ y: 200 }), chart.axis.labels({ y: 'max 200' })),
    () => (chart.axis.range({ min: { y: 30 }, max: { y: 70 } }), chart.axis.labels({ y: 'range 30 to 70' })),
    () => (chart.axis.range({ min: { y: false }, max: { y: false } }), chart.axis.labels({ y: 'back to auto' })),
  ];
  const labels = ['axis.range({ min, max })', 'axis.max({ y: 200 })', 'axis.range 30..70', 'axis.range(false)'];
  stage.every(1800, (i) => {
    states[i % 4]!();
    stage.say(`chart.${labels[i % 4]}`);
  });
  stage.say('chart.axis.range({ min: { y: 0 }, max: { y: 100 } })');
});
