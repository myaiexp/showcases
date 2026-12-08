// Custom legend: the items rendered into a separate element with an HTML template
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const legendBox = stage.pane({ grow: 0.18 });
    legendBox.style.cssText += ';display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;font:12px sans-serif';
    const chart = stage.own(
      bb.generate({
        bindto: stage.pane({ grow: 1 }),
        data: {
          columns: [
            ['cats', ...randInts(5, 10, 60, 1)],
            ['dogs', ...randInts(5, 10, 60, 2)],
            ['owls', ...randInts(5, 10, 60, 3)],
          ],
          type: bar(),
        },
        legend: {
          contents: {
            bindto: legendBox,
            template: "<span style='color:#fff;padding:2px 10px;border-radius:10px;background-color:{=COLOR}'>{=TITLE}</span>",
          },
        },
      }),
    );
    stage.every(2400, (i) => chart.load({ columns: [['cats', ...randInts(5, 10, 60, 40 + i)]] }));
    stage.say('legend.contents.bindto + template: HTML pills outside the chart');
  },
  { direction: 'column' },
);
