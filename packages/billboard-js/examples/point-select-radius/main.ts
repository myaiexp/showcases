// Selected point radius: selected points swell to r 9
import bb, { line, selection } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['load', ...walk(10, 50, 10, 3)]], type: line(), selection: { enabled: selection(), multiple: true } },
        point: { r: 3, select: { r: 9 } },
        legend: { show: false },
      }),
    );
    stage.every(900, (i) => {
      chart.unselect();
      chart.select(['load'], [i % 10, (i + 3) % 10]);
    });
    stage.say('point.select.r: 9 on points selected with chart.select()');
  },
  { hint: 'Click points to select them' },
);
