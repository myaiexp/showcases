// Market treemap: twelve sectors sized by value, re-tiled as the numbers move
import bb, { treemap } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sectors: [string, number][] = [
    ['Tech', 310], ['Health', 160], ['Finance', 150], ['Energy', 90],
    ['Retail', 85], ['Industry', 80], ['Media', 55], ['Telecom', 45],
    ['Utilities', 40], ['Materials', 35], ['Transport', 30], ['Property', 25],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      // Treemap labels are data labels: without data.labels, treemap.label draws nothing.
      data: { columns: sectors, type: treemap(), labels: { colors: '#fff' } },
      treemap: {
        tile: 'squarify',
        label: {
          threshold: 0.03,
          // Big tiles get the name, value and share; small ones only the name.
          format: (value: number, ratio: number, id: string, size: { width: number; height: number }) =>
            size.width > 70 && size.height > 40 ? `${id}\n${value} bn\n${(ratio * 100).toFixed(1)}%` : id,
        },
      },
      legend: { show: false },
      transition: { duration: 600 },
    }),
  );

  // Every tick moves each sector up or down a little and reloads the values.
  const rand = seeded(21);
  stage.every(1800, () => {
    for (const s of sectors) s[1] = Math.max(10, Math.round(s[1] * (0.85 + rand() * 0.3)));
    chart.load({ columns: sectors });
  });
  stage.say("treemap.tile: 'squarify', label.format by tile size");
});
