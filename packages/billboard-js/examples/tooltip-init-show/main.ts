// Tooltip on init: open at index 3 and stay open
import bb, { spline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['load', ...walk(8, 40, 10, 5)], ['peak', ...walk(8, 70, 10, 6)]], type: spline() },
      tooltip: { init: { show: true, x: 3 }, doNotHide: true },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['load', ...walk(8, 40, 10, 50 + i)]] }));
  stage.say('tooltip.init: { show: true, x: 3 } and tooltip.doNotHide: true');
});
