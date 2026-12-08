// Y regions: a green band for the safe range and an open-ended band for overload
import bb, { line, regions } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...regions(),
      data: { columns: [['temp', ...walk(20, 55, 12, 21, 10)]], type: line() },
      axis: { y: { min: 0, max: 100, padding: 0 } },
      regions: [
        { axis: 'y', start: 40, end: 70, opacity: 0.2, label: { text: 'safe', x: 4, y: 12 } },
        { axis: 'y', start: 85, opacity: 0.3, label: { text: 'overload', x: 4, y: 12, color: '#e06c75' } },
      ],
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['temp', ...walk(20, 55, 12, 210 + i, 10)]] }));
  stage.say('regions with axis "y": start only, end only, or both');
});
