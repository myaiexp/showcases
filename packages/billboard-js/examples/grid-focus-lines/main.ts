// Grid focus lines: crosshair lines that stop at the focused point
import bb, { line, grid } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...grid(),
      data: { columns: [['temp', ...walk(12, 20, 5, 3)]], type: line() },
      grid: { focus: { edge: true, y: true } },
      tooltip: { grouped: false },
      legend: { show: false },
    }),
  );
  stage.every(900, (i) => chart.tooltip.show({ index: i % 12 }));
  stage.say('grid.focus.edge and grid.focus.y with tooltip.grouped: false');
});
