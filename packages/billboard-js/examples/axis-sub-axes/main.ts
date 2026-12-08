// Additional axes: the left axis gets a second scale in percent, the bottom one a second in hours
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['battery', ...walk(12, 800, 90, 4, 100)]], type: areaSpline() },
      axis: {
        x: {
          axes: [{ domain: [0, 24], tick: { outer: false, count: 3, format: (v: string) => `${v}h` } }],
        },
        y: {
          min: 0,
          max: 1000,
          padding: 0,
          tick: { count: 5 },
          axes: [{ domain: [0, 100], tick: { outer: false, count: 3, format: (v: string) => `${v}%` } }],
        },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['battery', ...walk(12, 800, 90, 40 + i, 100)]] }));
  stage.say('axis.y.axes and axis.x.axes: more axes with their own domain');
});
