// Team radar: three players' six skills on one radar, with one player focused at a time
import bb, { radar } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const players = ['Aino', 'Mikko', 'Sanna'];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'skill',
        columns: [
          ['skill', 'Pace', 'Shooting', 'Passing', 'Dribbling', 'Defence', 'Stamina'],
          ['Aino', 88, 72, 64, 91, 35, 70],
          ['Mikko', 55, 48, 82, 60, 90, 85],
          ['Sanna', 70, 93, 75, 68, 52, 61],
        ],
        type: radar(),
      },
      radar: {
        axis: { max: 100 },
        level: { depth: 4, text: { show: !stage.preview, format: (x) => `${x}` } },
        size: { ratio: stage.preview ? 0.8 : 0.78 },
        direction: { clockwise: true },
      },
      point: { r: stage.preview ? 2 : 3.5 },
      legend: { show: !stage.preview },
    }),
  );

  // focus() brings one series forward and dims the rest; revert() undoes it.
  const show = (i: number): void => {
    const name = players[i % players.length]!;
    chart.focus(name);
    stage.say(`chart.focus('${name}')`);
  };
  stage.every(1700, show);
  stage.button('Revert', { onClick: () => chart.revert() });
});
