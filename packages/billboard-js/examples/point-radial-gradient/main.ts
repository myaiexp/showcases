// Radial gradient points: soft glowing dots
import bb, { scatter } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const data = (s: number) => [
    ['x', ...Array.from({ length: 14 }, (_, i) => i)],
    ['glow', ...randInts(14, 10, 90, s)],
    ['ember', ...randInts(14, 10, 90, s + 1)],
  ];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { x: 'x', columns: data(5), type: scatter() },
      point: { r: 9, radialGradient: { cx: 0.4, cy: 0.4, r: 0.7, stops: [[0.1, null, 1], [0.95, null, 0]] } },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: data(50 + 2 * i) }));
  stage.say('point.radialGradient with custom stops');
});
