// area.above / area.below: which side of the line gets the fill
import bb, { area } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // All panes first: a chart is sized from its pane when it is generated.
  const cells = [stage.pane(), stage.pane()];
  const make = (side: 'below' | 'above') =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text: `area.${side}: true` },
        data: { type: area(), columns: [['temp', ...randInts(8, 30, 80, 1)]] },
        area: { [side]: true },
        legend: { show: false },
      }),
    );
  const charts = [make('below'), make('above')];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['temp', ...randInts(8, 30, 80, i + 2)]] });
  });
  stage.say(stage.preview ? 'area.below | area.above' : 'area.below fills under the line (the default); area.above fills the space over it.');
});
