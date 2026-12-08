// Axis tooltip: value tags on the axes that follow the pointer (the card sweeps them by API)
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['price', ...walk(12, 60, 10, 8, 5)]], type: line() },
      axis: { tooltip: { backgroundColor: { x: '#2f6f4f', y: '#8a3a3a' } } },
      legend: { show: false },
    }),
  );
  stage.every(900, (i) => chart.tooltip.show({ index: i % 12 }));
  stage.say('axis.tooltip with a backgroundColor per axis');
});
