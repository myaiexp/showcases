// Grid lines: tick grids on both axes plus labelled target lines
import bb, { line, grid } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...grid(),
      data: { columns: [['sales', ...walk(12, 50, 15, 14)]], type: line() },
      grid: {
        x: { show: true, lines: [{ value: 4, text: 'launch', position: 'start' }] },
        y: { show: true, ticks: 5, lines: [{ value: 70, text: 'target', class: 'target' }] },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['sales', ...walk(12, 50, 15, 140 + i)]] }));
  stage.say('grid.x/y.show, plus lines: [{ value, text, position }]');
});
