// data.order: stack order of grouped series
import bb, { bar } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const sets = (k: number): (string | number)[][] => [
    ['small', 10 * k, 12 * k, 8 * k, 11 * k],
    ['large', 80, 70, 90, 85],
    ['mid', 40, 45, 35, 42],
  ];
  const make = (text: string, order: 'asc' | null) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { type: bar(), columns: sets(1), groups: [['small', 'large', 'mid']], order },
        legend: { show: false },
      }),
    );
  const charts = [make('order: asc', 'asc'), make('order: null', null)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: sets(1 + (i % 4)) });
  });
  stage.say(stage.preview ? 'data.order: asc | null' : 'Left: smallest total at the bottom. Right: order null keeps the order of the columns: small, large, mid.');
});
