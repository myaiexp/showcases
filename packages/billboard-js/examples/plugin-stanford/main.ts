// Stanford diagram plugin: scatter points coloured by how many times they were seen
import bb, { scatter } from 'billboard.js';
import Stanford from 'billboard.js/dist/plugin/billboardjs-plugin-stanford';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const rand = seeded(5);
  const n = stage.preview ? 60 : 160;
  const xs = Array.from({ length: n }, () => Math.round(rand() * 60));
  const ys = xs.map((x) => Math.max(0, Math.round(x + (rand() - 0.5) * 30)));
  const epochs = xs.map(() => 1 + Math.floor(rand() * 400));
  const polygons = [
    {
      points: [{ x: 0, y: 0 }, { x: 40, y: 40 }, { x: 0, y: 40 }],
      text: (value: number, percentage: number) => `above diagonal: ${value} (${percentage}%)`,
      opacity: 0.15,
    },
  ];
  stage.own(
    bb.generate({
      bindto: stage.root,
      data: { x: 'x', columns: [['x', ...xs], ['sample', ...ys]], type: scatter() },
      axis: { x: { min: 0, max: 65, tick: { fit: false } }, y: { min: 0, max: 65 } },
      legend: { show: false },
      point: { r: 4 },
      plugins: [
        new Stanford({
          colors: (t: number) => `hsl(${250 - 250 * t}, 90%, 50%)`,
          epochs,
          scale: { min: 1, max: 400, width: stage.preview ? 10 : 20 },
          lines: [{ x1: 0, y1: 0, x2: 65, y2: 65 }],
          regions: polygons,
        }),
      ],
    }),
  );
  stage.say('new Stanford({ epochs, scale, lines, regions })');
});
