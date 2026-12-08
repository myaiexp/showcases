// area.zerobased: whether the y axis must include 0
import bb, { area } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  const make = (zerobased: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `zerobased: ${zerobased}` },
        data: { type: area(), columns: [['load', ...randInts(7, 82, 96, 1)]] },
        area: { zerobased },
        legend: { show: false },
      }),
    );
  const charts = [make(true), make(false)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['load', ...randInts(7, 82, 96, i + 2)]] });
  });
  stage.say(stage.preview ? 'area.zerobased: true | false' : 'Left: the default keeps 0 on the axis. Right: area.zerobased false zooms to the data range.');
});
