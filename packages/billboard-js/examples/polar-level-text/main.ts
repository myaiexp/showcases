// polar.level.show / polar.level.text.show: rings and their numbers
import bb, { polar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const names = ['a', 'b', 'c', 'd'];
  const wedges = (seed: number): (string | number)[][] => names.map((n, i) => [n, randInts(1, 20, 100, seed + i)[0]!]);
  const make = (text: string, level: { show: boolean; text: { show: boolean; backgroundColor: string } }) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { type: polar(), columns: wedges(1) },
        polar: { label: { show: false }, level },
        legend: { show: false },
      }),
    );
  const bg = '#12151c';
  const charts = [
    make('text.show: false', { show: true, text: { show: false, backgroundColor: bg } }),
    make('level.show: false', { show: false, text: { show: true, backgroundColor: bg } }),
  ];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: wedges(i * 4 + 5) });
  });
  stage.say(stage.preview ? 'level.text.show | level.show' : 'Left: rings stay, their numbers go. Right: polar.level.show false removes the rings.');
});
