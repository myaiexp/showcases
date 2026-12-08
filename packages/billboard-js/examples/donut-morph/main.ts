// Shape morph: chart.load({ type }) turns the same three series into six different charts
import bb, { areaSpline, bar, donut, line, pie, step } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // Calling a resolver registers that type; its return value is the data.type string.
  const shapes = [
    { type: bar(), note: 'bar' },
    { type: areaSpline(), note: 'area-spline' },
    { type: step(), note: 'step' },
    { type: line(), note: 'line' },
    { type: donut(), note: 'donut: each series becomes a slice of its total' },
    { type: pie(), note: 'pie' },
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['solar', 12, 19, 31, 44, 38, 27],
          ['wind', 34, 29, 26, 31, 37, 41],
          ['hydro', 21, 22, 20, 18, 17, 19],
        ],
        type: bar(),
      },
      donut: { title: 'Energy\nmix', padAngle: 0.02, label: { format: (_v: number, ratio: number) => `${Math.round(ratio * 100)}%` } },
      pie: { padAngle: 0.02 },
      axis: { x: { type: 'category', categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] } },
      legend: { show: !stage.preview },
      transition: { duration: 700 },
    }),
  );

  let i = 0;
  const morph = (to: number): void => {
    i = to;
    // load() with only a type keeps the data and redraws it as that type.
    chart.load({ type: shapes[i]!.type });
    stage.say(`chart.load({ type: '${shapes[i]!.note.split(':')[0]}' })${shapes[i]!.note.includes(':') ? ' · ' + shapes[i]!.note.split(': ')[1] : ''}`);
  };
  stage.say("chart.load({ type: 'bar' })");
  stage.select('Type', {
    options: shapes.map((s, n) => ({ value: n, label: s.note.split(':')[0]! })),
    value: 0,
    onChange: morph,
  });
  stage.every(stage.preview ? 1800 : 2600, () => {
    if (stage.preview || autoplay) morph((i + 1) % shapes.length);
  });
  let autoplay = true;
  stage.toggle('Autoplay', { checked: true, onChange: (on) => (autoplay = on) });
});
