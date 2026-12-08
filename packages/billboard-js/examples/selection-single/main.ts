// Single selection: only one bar stays selected
import bb, { bar, selection } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          columns: [['v', ...randInts(7, 20, 90, 5)]],
          type: bar(),
          selection: { enabled: selection(), multiple: false },
        },
        legend: { show: false },
      }),
    );
    stage.every(1000, (i) => chart.select(['v'], [i % 7]));
    stage.say('data.selection.multiple: false keeps one selected point');
  },
  { hint: 'Click bars: only the last one stays selected' },
);
