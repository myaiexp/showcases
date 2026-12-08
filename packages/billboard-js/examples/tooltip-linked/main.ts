// Linked tooltips: two charts share x values and their tooltips move together
import bb, { areaSpline, bar } from 'billboard.js';
import { randInts, walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const upper = stage.pane();
    const lower = stage.pane();
    const top = stage.own(
      bb.generate({
        bindto: upper,
        data: { columns: [['price', ...walk(10, 60, 8, 1)]], type: areaSpline() },
        tooltip: { linked: { name: 'pair' } },
        legend: { show: false },
      }),
    );
    stage.own(
      bb.generate({
        bindto: lower,
        data: { columns: [['volume', ...randInts(10, 10, 90, 2)]], type: bar() },
        tooltip: { linked: { name: 'pair' } },
        legend: { show: false },
      }),
    );
    stage.every(1000, (i) => top.tooltip.show({ index: i % 10 }));
    stage.say("tooltip.linked: { name: 'pair' } moves both tooltips together");
  },
  { direction: 'column' },
);
