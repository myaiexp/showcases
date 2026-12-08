// Grouped selection: one click selects every series at that x
import bb, { line, selection } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          columns: [['a', ...walk(8, 60, 8, 1)], ['b', ...walk(8, 40, 8, 2)], ['c', ...walk(8, 20, 8, 3)]],
          type: line(),
          selection: { enabled: selection(), grouped: true },
        },
        point: { r: 4, select: { r: 8 } },
        legend: { show: false },
      }),
    );
    stage.every(1000, (i) => {
      chart.unselect();
      chart.select(['a', 'b', 'c'], [i % 8]);
    });
    stage.say('data.selection.grouped: true selects every series at that x');
  },
  { hint: 'Click a point: the whole column is selected' },
);
