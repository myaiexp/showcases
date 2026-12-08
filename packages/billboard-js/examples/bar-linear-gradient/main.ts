// bar.linearGradient: true for the default fade, or { x, y, stops } for your own
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const make = (text: string, linearGradient: boolean | { x: [number, number]; y: [number, number]; stops: [number, string | null, number][] }) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { type: bar(), columns: [['load', ...randInts(5, 40, 100, 1)]] },
        bar: { linearGradient },
        legend: { show: false },
      }),
    );
  const charts = [
    make('true', true),
    make('custom stops', {
      x: [0, 0],
      y: [0, 1],
      stops: [
        [0, '#ffb454', 1],
        [1, '#ff4d6d', 1],
      ],
    }),
  ];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['load', ...randInts(5, 40, 100, i + 2)]] });
  });
  stage.say(stage.preview ? 'bar.linearGradient: true | { stops }' : 'Left: bar.linearGradient true fades the series colour out. Right: your own stops, here amber to pink.');
});
