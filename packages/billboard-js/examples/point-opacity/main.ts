// Point opacity: overlapping scatter points seen through each other
import bb, { scatter } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cloud = (s: number): number[][] => {
    const rand = seeded(s);
    return [Array.from({ length: 80 }, () => Math.round(30 + rand() * 40)), Array.from({ length: 80 }, () => Math.round(30 + rand() * 40))];
  };
  const make = (s: number) => {
    const [x, y] = cloud(s) as [number[], number[]];
    return [['x', ...x], ['y', ...y]];
  };
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { x: 'x', columns: make(1), type: scatter() },
      point: { r: 9, opacity: 0.25 },
      axis: { x: { tick: { fit: false } } },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: make(10 + i) }));
  stage.slider('opacity', {
    min: 0.05,
    max: 1,
    step: 0.05,
    value: 0.25,
    onInput: (v) => {
      chart.config('point.opacity', v, true);
      stage.say(`point.opacity: ${v}`);
    },
  });
  stage.say('point.opacity: 0.25');
});
