// Legend item events: custom click, over and out handlers that log what they receive
import bb, { line } from 'billboard.js';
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
            ['red', ...walk(10, 50, 10, 1)],
            ['green', ...walk(10, 40, 10, 2)],
            ['blue', ...walk(10, 30, 10, 3)],
          ],
          type: line(),
        },
        point: { show: false },
        legend: {
          item: {
            onclick(id, visible) {
              stage.log(`onclick ${id} (visible: ${visible})`);
              this[visible ? 'hide' : 'show'](id);
            },
            onover(id) {
              stage.log(`onover ${id}`);
              this.focus(id);
            },
            onout() {
              this.focus();
            },
          },
        },
      }),
    );
    const ids = ['red', 'green', 'blue'];
    stage.every(1200, (i) => chart.focus(ids[i % 3]));
    stage.say('legend.item.onclick / onover / onout');
  },
  { hint: 'Click a legend item to hide it, hover to focus it' },
);
