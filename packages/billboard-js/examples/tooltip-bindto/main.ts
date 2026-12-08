// Tooltip bindto: the tooltip rows land in a readout pane under the chart
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const readout = stage.pane({ grow: 0.22 });
    readout.style.cssText += ';font:12px ui-monospace,monospace;display:flex;align-items:center;justify-content:center';
    const chart = stage.own(
      bb.generate({
        bindto: stage.pane({ grow: 1 }),
        data: {
          columns: [
            ['temp', ...walk(10, 20, 4, 1)],
            ['dew', ...walk(10, 12, 3, 2)],
          ],
          type: line(),
        },
        tooltip: {
          contents: {
            bindto: readout,
            template:
              '<div>{{<span style=color:{=COLOR};margin-right:12px>{=NAME} {=VALUE}</span>}}</div>',
          },
        },
        legend: { show: false },
      }),
    );
    stage.every(1000, (i) => chart.tooltip.show({ index: i % 10 }));
    stage.say('tooltip.contents.bindto: the readout is a fixed element');
  },
  { direction: 'column' },
);
