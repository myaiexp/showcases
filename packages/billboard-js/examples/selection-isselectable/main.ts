// isselectable: a function decides which points may be selected
import bb, { bar, selection } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const values = randInts(8, 10, 90, 6);
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          columns: [['v', ...values]],
          type: bar(),
          selection: { enabled: selection(), isselectable: (d) => (d.value ?? 0) > 50 },
        },
        legend: { show: false },
      }),
    );
    // Selecting through the API respects the rule too: only the tall bars end up selected.
    stage.every(1800, (i) => {
      chart.unselect();
      chart.select(['v'], i % 2 ? [0, 1, 2, 3] : [4, 5, 6, 7]);
    });
    stage.say('data.selection.isselectable: (d) => d.value > 50');
  },
  { hint: 'Click bars: only values over 50 can be selected' },
);
