// line.connectNull: false leaves a gap at null values, true draws across it
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  // Two nulls in the middle of the series.
  const series = (seed: number): (number | null)[] => randInts(8, 20, 90, seed).map((v, i) => (i === 3 || i === 4 ? null : v));

  const make = (connectNull: boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `connectNull: ${connectNull}` },
        data: { type: line(), columns: [['temp', ...series(1)]] },
        line: { connectNull },
        legend: { show: false },
      }),
    );
  const charts = [make(false), make(true)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['temp', ...series(i + 2)]] });
  });
  stage.say(stage.preview ? 'line.connectNull: false | true' : 'Left: the default, null values leave a gap. Right: line.connectNull joins the neighbours across it.');
});
