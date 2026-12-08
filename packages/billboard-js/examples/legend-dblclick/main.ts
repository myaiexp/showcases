// Legend double click: isolate one series, double click again to restore
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          columns: [
            ['mon', ...walk(10, 50, 10, 1)],
            ['tue', ...walk(10, 40, 10, 2)],
            ['wed', ...walk(10, 30, 10, 3)],
          ],
          type: areaSpline(),
        },
        point: { show: false },
        legend: { item: { interaction: { dblclick: true } } },
      }),
    );
    // A card cannot double click: it isolates a series through the API instead.
    const ids = ['mon', 'tue', 'wed'];
    stage.every(1800, (i) => {
      const keep = ids[i % 3]!;
      chart.hide(ids.filter((id) => id !== keep));
      chart.show(keep);
    });
    stage.say('legend.item.interaction.dblclick: true');
  },
  { hint: 'Double click a legend item to isolate it, again to restore' },
);
