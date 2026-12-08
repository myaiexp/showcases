// X regions: shaded spans with a label and an opacity
import bb, { areaSpline, regions } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...regions(),
      data: { columns: [['load', ...walk(24, 50, 12, 5)]], type: areaSpline() },
      regions: [
        { axis: 'x', start: 4, end: 9, opacity: 0.25, label: { text: 'deploy', color: '#f2c14e', center: 'x' } },
        { axis: 'x', start: 16, end: 20, opacity: 0.35, class: 'incident', label: { text: 'incident', y: 12 } },
      ],
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['load', ...walk(24, 50, 12, 50 + i)]] }));
  stage.say('regions: [{ axis: "x", start, end, opacity, label }]');
});
