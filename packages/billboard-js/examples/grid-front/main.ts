// Grid in front: grid lines drawn over the bars instead of behind them
import bb, { bar, grid } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...grid(),
      data: { columns: [['sales', ...randInts(7, 30, 90, 4)]], type: bar() },
      grid: { front: true, y: { show: true, lines: [{ value: 60, text: 'goal' }] }, lines: { front: true } },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['sales', ...randInts(7, 30, 90, 40 + i)]] }));
  stage.toggle('grid.front', {
    checked: true,
    onChange: (on) => {
      chart.config('grid.front', on, true);
      chart.config('grid.lines.front', on, true);
      stage.say(`grid.front: ${on}`);
    },
  });
  stage.say('grid.front: true draws the lines over the bars');
});
