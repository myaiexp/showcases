// data.idConverter: change every id on the way in
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['CPU_LOAD', ...randInts(7, 20, 90, seed)],
    ['MEM_USED', ...randInts(7, 30, 70, seed + 9)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: sets(1),
        // CPU_LOAD becomes "cpu load" in the legend, tooltip and class names.
        idConverter: (id: string) => id.toLowerCase().replace('_', ' '),
      },
      legend: { show: true },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'idConverter: id => id.toLowerCase()' : 'The data uses ids like CPU_LOAD; data.idConverter turns them into "cpu load" for the legend and tooltip.');
});
