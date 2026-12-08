// load with append: each call adds three values to the end of the series
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  let n = 0;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['stock', ...walk(5, 50, 6, 1)]], type: areaSpline() },
      axis: { x: { tick: { culling: { max: 8 } } } },
      legend: { show: false },
      point: { show: false },
    }),
  );
  const add = (): void => {
    n++;
    if (n > 7) {
      n = 0;
      chart.load({ columns: [['stock', ...walk(5, 50, 6, 100)]] });
      stage.say('load({ columns }) replaced the series');
      return;
    }
    chart.load({ columns: [['stock', ...walk(3, 55, 8, 10 + n)]], append: true });
    stage.say('chart.load({ columns, append: true })');
  };
  stage.every(1300, add);
  stage.button('append 3', { onClick: add });
  stage.say('chart.load({ columns, append: true })');
});
