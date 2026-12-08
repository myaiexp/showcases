// Template function: show a legend item per series, but hide 'noise' from it
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const legendBox = stage.pane({ grow: 0.18 });
    legendBox.style.cssText += ';display:flex;gap:10px;justify-content:center;align-items:center;font:12px sans-serif';
    const chart = stage.own(
      bb.generate({
        bindto: stage.pane({ grow: 1 }),
        data: {
          columns: [
            ['signal', ...walk(12, 50, 10, 1)],
            ['trend', ...walk(12, 40, 6, 2)],
            ['noise', ...walk(12, 30, 14, 3)],
          ],
          type: line(),
        },
        point: { show: false },
        legend: {
          contents: {
            bindto: legendBox,
            template: (id: string, color: string) =>
              id === 'noise' ? '' : `<span><b style="color:${color}">&#9632;</b> ${id.toUpperCase()}</span>`,
          },
        },
      }),
    );
    stage.every(2400, (i) => chart.load({ columns: [['signal', ...walk(12, 50, 10, 40 + i)]] }));
    stage.say("legend.contents.template as a function: returns '' for 'noise'");
  },
  { direction: 'column' },
);
